/**
 * The frame recorder the docs checks share: the shared player (`public/player/`, `bun run
 * docs:player`) in headless Chrome over the DevTools protocol, with a script of the caller's
 * installed before any page script runs, and a poll that reads what that script recorded.
 *
 * `check-palette.ts` asks which colors the first frame paints; `check-first-frame.ts` asks how long
 * the first frame takes. Both need the same server, the same window, and the same way of reading a
 * page back, so it lives here once.
 *
 * Two ways in, one session:
 * - `watchDemo` is the cold start: a Chrome of its own per run, the measurement
 *   `check-first-frame.ts` keeps its budget against.
 * - `openBrowser` is the warm one: a single Chrome whose `watch` opens an incognito browser context
 *   per run (`Target.createBrowserContext`), so a series of runs over the same demos shares one
 *   process without sharing `localStorage`, cache or cookies. `check:palette` runs its palettes ×
 *   schemes side by side through it, a few at a time.
 *
 * Chrome: `NSH_BROWSER` or `CHROME_PATH` names it, else the usual install paths are tried
 * (`findChrome` in `scripts/lint/browser.ts`).
 * Nothing here compiles NSH or needs the site built: it reads the packaged player.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { findChrome } from "../../../scripts/lint/browser";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const publicRoot = path.join(docsRoot, "public");

/** The player's `index.html` is built, or the check cannot read it. */
export function packagedPlayer(label: string): void {
  if (fs.existsSync(path.join(publicRoot, "player", "index.html"))) return;
  console.error(`${label}: public/player/ is not built — run \`bun run docs:player\``);
  process.exit(1);
}

/** The packaged site as a static server: what a player page fetches, off a port of its own. */
export function servePackagedSite(): { origin: string; stop: () => void } {
  const server = Bun.serve({
    port: 0,
    fetch(request) {
      const url = new URL(request.url);
      let file = path.join(publicRoot, decodeURIComponent(url.pathname));
      if (url.pathname.endsWith("/")) file = path.join(file, "index.html");
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
        return new Response("not found", { status: 404 });
      }
      return new Response(Bun.file(file), { headers: { "cache-control": "no-store" } });
    },
  });
  return {
    origin: `http://127.0.0.1:${server.port}`,
    stop: () => {
      void server.stop(true);
    },
  };
}

/** A DevTools client: one command at a time, replies matched by id, events passed on. */
type Reply = {
  id?: number;
  result?: Record<string, unknown>;
  error?: { message: string };
  method?: string;
  params?: unknown;
  sessionId?: string;
};

export type DevTools = {
  send: (method: string, params?: unknown, session?: { sessionId: string }) => Promise<Reply>;
  /** Subscribe to events; the returned function unsubscribes. */
  on: (handler: (message: Reply) => void) => () => void;
  close: () => void;
};

export type WatchOptions = {
  /** How the check names itself in what it prints and in what it throws. */
  label: string;
  url: string;
  /** The recorder, installed before the page's own scripts run. */
  source: string;
  /** How long to keep polling after the navigation, in milliseconds. */
  deadlineMs: number;
  /** Also keep the compositor's frames (a screencast), as PNG bytes. */
  screencast?: (png: Buffer, frameSessionId: number) => void;
  /** Read the page back; `true` stops the watch (the caller has what it came for). */
  poll: (read: (expression: string) => Promise<string>) => Promise<boolean>;
};

/** A Chrome kept open for a series of runs, each in its own browser context. */
export type Browser = {
  /** One run: a fresh incognito context, its page, recorded and polled like `watchDemo`. */
  watch: (options: Omit<WatchOptions, "label">) => Promise<void>;
  /** Shut Chrome down and remove its profile. */
  close: () => Promise<void>;
};

/**
 * A demo's page in a Chrome of its own (a throwaway profile, the window every check measures in),
 * recorded by `source`, polled until `poll` is done or `deadlineMs` passes — whichever comes first.
 *
 * This is the cold start: `check-first-frame.ts` measures from the process Chrome starts here, so
 * it keeps a Chrome per run. A series of runs that is not measuring startup wants `openBrowser`.
 */
export async function watchDemo(options: WatchOptions): Promise<void> {
  const { label, ...run } = options;
  const { devtools, browser, profile } = await launch(label);
  try {
    // One page, in the profile's own default context: the cold start a visitor gets.
    const created = await devtools.send("Target.createTarget", { url: "about:blank" });
    const { targetId } = created.result as { targetId: string };
    const attached = await devtools.send("Target.attachToTarget", { targetId, flatten: true });
    const { sessionId } = attached.result as { sessionId: string };
    await runSession(devtools, sessionId, run);
  } finally {
    await shutdown(devtools, browser, profile);
  }
}

/**
 * One Chrome, many runs: what `check:palette` uses to try dozens of theme combinations without
 * paying for a browser each time. Every `watch` opens an incognito browser context of its own, so
 * runs side by side cannot see one another's `localStorage` (the palette is seeded there).
 */
export async function openBrowser(label: string): Promise<Browser> {
  const { devtools, browser, profile } = await launch(label);
  let closed = false;
  return {
    async watch(options) {
      if (closed) throw new Error(`${label}: the browser is closed`);
      const created = await devtools.send("Target.createBrowserContext", {
        disposeOnDetach: false,
      });
      const { browserContextId } = created.result as { browserContextId: string };
      let targetId: string | undefined;
      try {
        const target = await devtools.send("Target.createTarget", {
          url: "about:blank",
          browserContextId,
        });
        targetId = (target.result as { targetId: string }).targetId;
        const attached = await devtools.send("Target.attachToTarget", {
          targetId,
          flatten: true,
        });
        const { sessionId } = attached.result as { sessionId: string };
        await runSession(devtools, sessionId, options);
      } finally {
        if (targetId) {
          await devtools.send("Target.closeTarget", { targetId }).catch(() => undefined);
        }
        await devtools
          .send("Target.disposeBrowserContext", { browserContextId })
          .catch(() => undefined);
      }
    },
    async close() {
      if (closed) return;
      closed = true;
      await shutdown(devtools, browser, profile);
    },
  };
}

/**
 * One page session, whichever Chrome it lives in: the recorder installed before the navigation, the
 * screen cast started when asked for, the navigation, then the poll until it is done or out of
 * time. Every event handler here is matched by `sessionId` — a shared browser has several sessions
 * talking at once and each must read only its own.
 */
async function runSession(
  devtools: DevTools,
  sessionId: string,
  { url, source, deadlineMs, screencast, poll }: Omit<WatchOptions, "label">,
): Promise<void> {
  const session = { sessionId };
  let unsubscribe: (() => void) | undefined;
  await devtools.send("Page.enable", {}, session);
  await devtools.send("Runtime.enable", {}, session);
  await devtools.send("Page.addScriptToEvaluateOnNewDocument", { source }, session);
  if (screencast) {
    unsubscribe = devtools.on((message) => {
      if (message.method !== "Page.screencastFrame" || message.sessionId !== sessionId) return;
      const { data, sessionId: frame } = message.params as { data: string; sessionId: number };
      screencast(Buffer.from(data, "base64"), frame);
      void devtools.send("Page.screencastFrameAck", { sessionId: frame }, session).catch(() => {});
    });
    await devtools.send(
      "Page.startScreencast",
      { format: "png", maxWidth: 1024, maxHeight: 700, everyNthFrame: 1 },
      session,
    );
  }
  try {
    await devtools.send("Page.navigate", { url }, session);
    const read = async (expression: string) => {
      const evaluated = await devtools.send(
        "Runtime.evaluate",
        { expression, returnByValue: true },
        session,
      );
      return (evaluated.result as { result: { value?: string } }).result.value ?? "";
    };
    const deadline = Date.now() + deadlineMs;
    while (Date.now() < deadline) {
      await Bun.sleep(100);
      // Out of time: a check that cannot see the page fails rather than waits forever.
      if ((await poll(read)) || Date.now() > deadline) break;
    }
  } finally {
    unsubscribe?.();
    if (screencast) {
      await devtools.send("Page.stopScreencast", {}, session).catch(() => {});
    }
  }
}

/** A Chrome at a throwaway profile, its debugger connected: the frames either entry point runs in. */
async function launch(label: string): Promise<{
  devtools: DevTools;
  browser: ReturnType<typeof Bun.spawn>;
  profile: string;
}> {
  const chrome = findChrome();
  if (!chrome) {
    console.error(`${label}: no Chrome found — set CHROME_PATH`);
    process.exit(1);
  }
  // The port `freePort()` hands out can be taken by another process in the moment before Chrome
  // binds it; a fresh profile and port on a second attempt costs a second and saves the run.
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    // A throwaway profile outside the tree: Chrome writes to it until it exits, then it is removed.
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-demo-frames-"));
    const port = freePort();
    const browser = Bun.spawn(
      [
        chrome,
        // The window every check measures in, at `?idiom=desktop` sizes.
        "--headless",
        "--disable-gpu",
        "--force-prefers-reduced-motion",
        "--hide-scrollbars",
        "--no-first-run",
        "--no-default-browser-check",
        "--force-device-scale-factor=1",
        "--window-size=1024,700",
        `--user-data-dir=${profile}`,
        `--remote-debugging-port=${port}`,
        "about:blank",
      ],
      { stdout: "ignore", stderr: "ignore" },
    );
    try {
      const devtools = await connect(port, label);
      return { devtools, browser, profile };
    } catch (error) {
      last = error;
      browser.kill(9);
      await browser.exited;
      fs.rmSync(profile, { recursive: true, force: true });
      await Bun.sleep(150);
    }
  }
  throw new Error(`${label}: Chrome did not come up (${String(last)})`);
}

/** The socket closed and Chrome gone, its profile removed once it has exited. */
async function shutdown(
  devtools: DevTools,
  browser: ReturnType<typeof Bun.spawn>,
  profile: string,
): Promise<void> {
  devtools.close();
  browser.kill();
  // A Chrome that does not go on its own is killed, hard, rather than holding the check open.
  const exited = await Promise.race([
    browser.exited.then(() => true),
    Bun.sleep(5000).then(() => false),
  ]);
  if (!exited) {
    browser.kill(9);
    await browser.exited;
  }
  // Chrome writes to its profile while it shuts down: remove the profile once it has exited.
  fs.rmSync(profile, { recursive: true, force: true });
}

/** A port nothing listens on: Chrome's debugger, a moment from now. */
export function freePort(): number {
  const probe = Bun.serve({ port: 0, fetch: () => new Response("") });
  const port = probe.port;
  void probe.stop(true);
  if (port === undefined) throw new Error("no free port");
  return port;
}

async function connect(port: number, label: string): Promise<DevTools> {
  const deadline = Date.now() + 8000;
  let target: string | undefined;
  while (Date.now() < deadline && !target) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      target = ((await response.json()) as { webSocketDebuggerUrl?: string }).webSocketDebuggerUrl;
    } catch {
      await Bun.sleep(100);
    }
  }
  if (!target) throw new Error(`${label}: Chrome's debugger did not come up`);
  const socket = new WebSocket(target);
  await new Promise<void>((resolve, reject) => {
    socket.addEventListener("open", () => resolve(), { once: true });
    socket.addEventListener("error", () => reject(new Error(`${label}: debugger socket`)), {
      once: true,
    });
  });
  let next = 0;
  const waiting = new Map<
    number,
    { method: string; resolve: (value: Reply) => void; reject: (e: Error) => void }
  >();
  const handlers: ((message: Reply) => void)[] = [];
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(String(event.data)) as Reply;
    if (message.id !== undefined) {
      const slot = waiting.get(message.id);
      if (!slot) return;
      waiting.delete(message.id);
      if (message.error)
        slot.reject(new Error(`${label}: ${slot.method}: ${message.error.message}`));
      else slot.resolve(message);
    } else {
      for (const handler of handlers) handler(message);
    }
  });
  return {
    send(method: string, params: unknown = {}, session?: { sessionId: string }) {
      const id = ++next;
      socket.send(JSON.stringify({ id, method, params, ...session }));
      return new Promise<Reply>((resolve, reject) => waiting.set(id, { method, resolve, reject }));
    },
    on(handler: (message: Reply) => void) {
      handlers.push(handler);
      return () => {
        const at = handlers.indexOf(handler);
        if (at >= 0) handlers.splice(at, 1);
      };
    },
    close() {
      socket.close();
    },
  };
}
