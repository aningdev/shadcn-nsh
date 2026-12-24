/**
 * The palette's first frame: a demo the site switched to `shadcn` must draw shadcn from its very
 * first frame — no frame of the build-time theme first, which a visitor would see as a flash.
 *
 *   bun run check:palette [--only button,card] [--schemes dark,light] [--shots <dir>]
 *                         [--wait 1200] [--deadline 8000]
 *
 * Opens the shared player (`public/player/?demo=<id>`, `bun run docs:player`) in one headless Chrome over
 * the DevTools protocol (`demo-frames.ts`), with the palette seeded in localStorage before any page
 * script runs — what the site's switch does before it loads a panel again — and records what each
 * display frame paints: the colors the app writes into the page (its views' inline styles) and into
 * its canvases (icons and the like), frame by frame. The first frame with content must already be
 * drawn in the chosen theme's colors, and no frame may paint a color that theme does not have.
 *
 * The default demos are one of each shape a theme can break in: a basic action (`button`), a surface
 * (`card`), a floating overlay (`dialog`), a text field (`input`), a list popover (`select`) and a
 * segmented switch (`tabs`). `--only` takes one id or a comma-separated list.
 *
 * Each palette in `apps/showcase/lib/palettes.ts` is a run. `nsh-gallery`, the build-time theme, is the control: its
 * run has to show colors no other theme has, in every demo. Those are what a flash of it would paint
 * in another palette's run, so that run only has to stay inside its own theme's colors. It need not
 * show unique ones: a black-and-white theme has none.
 * Runs share one Chrome (`openBrowser`), each in an incognito browser context of its own — the
 * palettes seed the same storage key and would otherwise read one another's. The runs share the
 * cores (`CONCURRENCY`); that is what the check's time is spent on now that a browser is not
 * started per run.
 *
 * `--shots <dir>` also keeps the compositor's frames (a screencast) as
 * `palette-<demo>-<id>-<scheme>/frame-<n>.png`, for a look by eye beside it.
 *
 * `--deadline <ms>` is the longest a run may take to see the page (8000 by default): a demo that
 * never paints fails the run rather than holding the check open.
 *
 * Chrome: `NSH_BROWSER` or `CHROME_PATH` names it, else the usual install paths are tried.
 * Nothing here compiles NSH or needs the site built: it reads the packaged player and the theme files.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseColor } from "../../../packages/theme/relative-color";
import { ALL_THEMES } from "../../../packages/theme/themes/index";
import { type PaletteId, PALETTES, PREFERENCES_KEY } from "../../showcase/lib/palettes";
import { openBrowser, packagedPlayer, servePackagedSite } from "./demo-frames";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The demos the check covers: one of each shape a theme can break in. */
export const DEFAULT_DEMOS = ["button", "card", "dialog", "input", "select", "tabs"] as const;

/** The theme the player is built with: the one a visitor would see flash. */
const CONTROL: PaletteId = "nsh-gallery";

/**
 * How many runs share the browser at once: one per core, at most 8, the way `nsh package` shares
 * its cores (`PACKAGE_CONCURRENCY`). A run is a page in the one browser, so more of them mostly
 * costs memory; `PALETTE_JOBS` overrides it.
 */
export const CONCURRENCY =
  Number(process.env.PALETTE_JOBS) || Math.min(os.availableParallelism(), 8);

/** Every string a theme file holds (a gradient's stops and a shadow's colors are in one). */
export function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

/**
 * A color as its sRGB channels (`"r,g,b"`), comparing a theme's colors with what the page paints —
 * the page gets `rgb()` and hex from the runtime, the theme files say `oklch()`. `null` for a value
 * that is no single color this can compare: a `var()`, a `color-mix()`, a gradient, a name. Those
 * are reported as skipped rather than dropped in silence; the checks below only compare colors.
 *
 * The conversion is `packages/theme/relative-color.ts`'s (`parseColor`, 8-bit sRGB, the same
 * rounding the theme build uses), so a color here and a color in the theme are the same number.
 */
export function rgb(value: string): string | null {
  try {
    const { r, g, b, a } = parseColor(value);
    // Nothing painted: a transparent border or fill is not one of a theme's colors.
    if (a === 0) return null;
    return [r, g, b].map((channel) => Math.round(channel)).join(",");
  } catch {
    return null;
  }
}

/** A theme's colors, and the values that were not one (see `rgb`). */
export type ThemeColors = { colors: Set<string>; skipped: Set<string> };

/** A palette with its theme's colors read out. */
type PaletteColors = (typeof PALETTES)[number] & ThemeColors;

/** A palette's colors: every color its theme holds — the spec and the `theme.json` built from it. */
export function themeColors(id: PaletteId): ThemeColors {
  const theme = ALL_THEMES.find((entry) => entry.id === id);
  if (!theme) throw new Error(`palette: no theme "${id}"`);
  const colors = new Set<string>();
  const skipped = new Set<string>();
  for (const value of [...strings(theme.spec), ...strings(theme.theme)]) {
    const color = rgb(value);
    if (color === null) skipped.add(value);
    else colors.add(color);
  }
  return { colors, skipped };
}

/** The colors only `a` has: what the other theme's canvas or page never shows. */
export function ownOnly(a: Set<string>, b: Set<string>): Set<string> {
  return new Set([...a].filter((color) => !b.has(color)));
}

/** `--only a,b` → `["a", "b"]`; no flag → the default demos. */
export function demoIds(only: string | undefined): string[] {
  const ids = only
    ?.split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return ids && ids.length > 0 ? ids : [...DEFAULT_DEMOS];
}

/** What the page records, frame by frame. */
type Frame = {
  /** Milliseconds since the navigation started, at the frame's start. */
  t: number;
  /** How many fills and strokes the frame drew on canvases. */
  draws: number;
  /** The views on screen at the frame's start; 0 while the page keeps them hidden. */
  views: number;
  colors: string[];
};

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const named = (name: string): string | undefined => {
    const at = args.indexOf(name);
    return at < 0 ? undefined : args[at + 1];
  };
  const demos = demoIds(named("--only"));
  packagedPlayer("check:palette");
  const schemes = (named("--schemes") ?? "dark,light").split(",").map((scheme) => scheme.trim());
  const shots = named("--shots");
  /** How long to keep recording after the first painted frame, in milliseconds. */
  const wait = Number(named("--wait") ?? 1200);
  /** How long a run may take to see the page at all, in milliseconds. */
  const deadline = Number(named("--deadline") ?? 8000);

  /** The demo app's id and the key its storage keeps the palette under (`src/lib/palette.ts`). */
  const nsh = JSON.parse(fs.readFileSync(path.join(docsRoot, "demos", "nsh.json"), "utf8")) as {
    id: string;
  };
  const storageKey = `nsh:${nsh.id}:${PREFERENCES_KEY}`;

  const palettes = PALETTES.map((palette) => ({ ...palette, ...themeColors(palette.id) }));
  const skipped = new Set(palettes.flatMap((palette) => palette.skipped));

  const server = servePackagedSite();
  const origin = server.origin;
  let failed = 0;
  let runs = 0;
  const browser = await openBrowser("check:palette");
  try {
    const jobs = demos.flatMap((demo) =>
      palettes.flatMap((palette) =>
        schemes.map((scheme) => async () => {
          runs += 1;
          // Awaited on its own line: `failed += await …` reads `failed` before the wait, and the
          // runs beside it would lose their counts.
          const failures = await check({
            browser,
            origin,
            demo,
            palette,
            scheme,
            storageKey,
            wait,
            deadline,
            shots,
            palettes,
          });
          if (failures > 0) failed += 1;
        }),
      ),
    );
    await inPool(jobs, CONCURRENCY);
  } finally {
    await browser.close();
    server.stop();
  }

  // A theme value this cannot read is one the comparison is blind to: say how many, not just drop them.
  if (skipped.size > 0) {
    console.log(
      `palette: ${skipped.size} theme value(s) are not a single color (var(), color-mix(), gradient, name) and were left out of the comparison`,
    );
  }
  if (failed > 0) {
    console.error(`palette: ${failed} of ${runs} run(s) failed`);
    process.exit(1);
  }
  console.log(
    `palette: every palette's first frame is drawn in it (${demos.join(", ")}; ${schemes.join(", ")})`,
  );
}

/** One run, compared: its first painted frame carries its own theme's colors and no other's. */
async function check({
  browser,
  origin,
  demo,
  palette,
  scheme,
  storageKey,
  wait,
  deadline,
  shots,
  palettes,
}: {
  browser: Awaited<ReturnType<typeof openBrowser>>;
  origin: string;
  demo: string;
  palette: PaletteColors;
  scheme: string;
  storageKey: string;
  wait: number;
  deadline: number;
  shots: string | undefined;
  palettes: PaletteColors[];
}): Promise<number> {
  const name = `${demo}: palette=${palette.id}, ${scheme}`;
  const frames = await run({
    browser,
    origin,
    demo,
    palette: palette.id,
    scheme,
    storageKey,
    wait,
    deadline,
    shots,
  });
  const expected = expectedColors(palette, palettes);
  const foreignColors = new Set(
    palettes
      .filter((other) => other.id !== palette.id)
      .flatMap((other) => [...ownOnly(other.colors, palette.colors)]),
  );

  const painted = frames.filter((frame) => frame.draws > 0 || frame.views > 0);
  const first = painted[0];
  if (!first) {
    console.error(`palette: ${name}: nothing was painted`);
    return 1;
  }
  const colorsOf = (frame: Frame) =>
    frame.colors.map(rgb).filter((color): color is string => color !== null);
  const early = colorsOf(first).filter((color) => foreignColors.has(color));
  const all = [...new Set(painted.flatMap(colorsOf))];
  const late = all.filter((color) => foreignColors.has(color));
  const themed = colorsOf(first).filter((color) => expected.has(color));
  console.log(
    `palette: ${name}: first frame at ${Math.round(first.t)} ms, ${first.views} views, ${first.colors.length} colors (${themed.length} of the theme's)`,
  );
  let failed = 0;
  if (themed.length === 0) {
    console.error(
      `palette: ${name}: the first frame carries none of the ${palette.id} theme's colors`,
    );
    console.error(`palette:   it painted: ${first.colors.slice(0, 8).join(", ")}`);
    failed += 1;
  }
  if (late.length > 0) {
    console.error(`palette: ${name}: it painted ${late.length} color(s) only another theme has:`);
    console.error(`palette:   ${late.slice(0, 8).join(", ")}`);
    if (early.length > 0) console.error(`palette:   ${early.length} of them in the first frame`);
    failed += 1;
  }
  return failed;
}

/**
 * The colors of which a palette's first frame must paint one: its theme's, and for the control only
 * those no other theme has (see the head of this file).
 */
export function expectedColors(
  palette: { id: PaletteId; colors: Set<string> },
  all: { id: PaletteId; colors: Set<string> }[],
): Set<string> {
  return palette.id === CONTROL ? ownOnly(palette.colors, union(all, palette.id)) : palette.colors;
}

/** All the other palettes' colors, as one set. */
function union(all: { id: PaletteId; colors: Set<string> }[], except: PaletteId): Set<string> {
  const out = new Set<string>();
  for (const palette of all) {
    if (palette.id === except) continue;
    for (const color of palette.colors) out.add(color);
  }
  return out;
}

/** One run: the page in `palette` and `scheme`, in a browser context of its own, its frames read back. */
async function run({
  browser,
  origin,
  demo,
  palette,
  scheme,
  storageKey,
  wait,
  deadline,
  shots,
}: {
  browser: Awaited<ReturnType<typeof openBrowser>>;
  origin: string;
  demo: string;
  palette: PaletteId;
  scheme: string;
  storageKey: string;
  wait: number;
  deadline: number;
  shots: string | undefined;
}): Promise<Frame[]> {
  const params = new URLSearchParams({ demo, idiom: "desktop", theme: scheme });
  const url = `${origin}/player/index.html?${params.toString()}`;
  const dir = shots ? path.join(shots, `palette-${demo}-${palette}-${scheme}`) : undefined;
  if (dir) fs.mkdirSync(dir, { recursive: true });
  let frames: Frame[] = [];
  // Enough frames after the first painted one to see a swap that came later.
  let until = 0;
  let at = 0;
  await browser.watch({
    url,
    source: sampler(palette, storageKey),
    deadlineMs: deadline,
    screencast: dir
      ? (png) => {
          fs.writeFileSync(path.join(dir, `frame-${String(at++).padStart(2, "0")}.png`), png);
        }
      : undefined,
    poll: async (read) => {
      const seen = await read("JSON.stringify(window.__paletteFrames ?? [])");
      frames = JSON.parse(seen || "[]") as Frame[];
      const painted = frames.findIndex((frame) => frame.draws > 0 || frame.views > 0);
      if (painted >= 0 && until === 0) until = Date.now() + wait;
      return until > 0 && Date.now() > until;
    },
  });
  return frames;
}

/** Run `jobs` with at most `limit` in flight; every one runs even if an earlier one throws. */
async function inPool(jobs: (() => Promise<void>)[], limit: number): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++]!;
      await job();
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker));
}

function sampler(palette: string, key: string): string {
  return `(() => {
  try { localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify({ theme: palette }))}); } catch {}
  const frames = [];
  Object.defineProperty(window, "__paletteFrames", { value: frames });
  let pending = { t: performance.now(), draws: 0, views: 0, colors: [] };
  const seen = new Set();
  const add = (value) => {
    if (typeof value === "string" && value && !seen.has(value)) {
      seen.add(value);
      pending.colors.push(value);
    }
  };
  const flush = () => {
    frames.push(pending);
    pending = { t: performance.now(), draws: 0, views: 0, colors: [] };
    seen.clear();
  };

  // What the app draws on its canvases (icons and the like).
  const ctx = CanvasRenderingContext2D.prototype;
  const style = (name) => {
    const desc = Object.getOwnPropertyDescriptor(ctx, name);
    if (!desc || !desc.set) return;
    Object.defineProperty(ctx, name, {
      configurable: true,
      get() { return desc.get.call(this); },
      set(value) { desc.set.call(this, value); add(value); },
    });
  };
  style("fillStyle");
  style("strokeStyle");
  const stop = CanvasGradient.prototype.addColorStop;
  CanvasGradient.prototype.addColorStop = function (offset, value) {
    add(String(value));
    return stop.call(this, offset, value);
  };
  for (const name of ["fillRect", "fill", "fillText", "strokeRect", "stroke", "strokeText"]) {
    const original = ctx[name];
    if (typeof original !== "function") continue;
    ctx[name] = function (...rest) {
      const page = document.getElementById("app");
      if (page && page.style.visibility === "hidden") return original.apply(this, rest);
      pending.draws += 1;
      add(this.fillStyle);
      add(this.strokeStyle);
      return original.apply(this, rest);
    };
  }

  // What the app writes into the page: its views' inline styles.
  const sampleViews = () => {
    const page = document.getElementById("app");
    if (page && page.style.visibility === "hidden") return;
    const root = document.querySelector(".nsh-root");
    if (!root) return;
    const views = root.querySelectorAll("[style]");
    if (views.length > pending.views) pending.views = views.length;
    for (const view of views) {
      const s = view.style;
      add(s.backgroundColor);
      add(s.color);
      add(s.borderColor);
      add(s.borderTopColor);
      add(s.borderBottomColor);
      add(s.fill);
      add(s.stroke);
    }
  };

  const tick = () => { sampleViews(); flush(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})();`;
}

if (import.meta.main) await main();
