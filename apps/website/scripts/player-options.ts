/**
 * The docs panel's two parameters, made to work in the page `nsh package --target web` writes.
 *
 * The panel gives a demo the layout's idiom (`?idiom=phone|desktop`) and the site's theme
 * (`?theme=light|dark`, and a `postMessage({ theme })` when it changes), as the website's player
 * page takes them (the player page on nsh.dev). The release template the installed CLI writes
 * has no entry for either, so this module adds them to the page after packaging.
 *
 * The page's own chrome — `theme-color` and the html/body background — is painted from the theme
 * data at build time, before the app's first frame: the chosen palette's `background` for the
 * appearance the page starts in. A running app has no event for its palette or `setColorScheme`,
 * so later switches inside an app are left to a fresh load (the site reloads a demo for a palette
 * and messages it for an appearance).
 */
import fs from "node:fs";
import path from "node:path";

import { parseColor } from "../../../packages/theme/relative-color";
import { ALL_THEMES } from "../../../packages/theme/themes/index";
import type { PaletteId } from "../../showcase/lib/palettes";

/** Where a packaged page's palette and appearance come from, from the app's `nsh.json` side. */
export interface PlayerTheme {
  /** The build-time theme, used when no stored palette answers. */
  readonly base: PaletteId;
  /** The localStorage key of the app's preferences (one JSON object), whose `theme` is the palette
   * and `appearance` the appearance it starts in. */
  readonly preferences?: string;
  /** Where the app keeps its appearance (`system|light|dark`), if it keeps one. */
  readonly appearance?: string;
  /** Theme Studio's saved configuration, which can override the base palette and background. */
  readonly studio?: string;
  /**
   * The Storage key the hosted page writes `?demo=` to, which the player reads: the page is one
   * app for every demo, so the demo is an option of the page, like the theme. Absent, the page
   * does not touch Storage.
   */
  readonly demo?: string;
}

/** A theme's background per appearance, as the 8-bit sRGB hex a meta and CSS can both carry. */
function backgroundHex(value: string): string {
  const { r, g, b } = parseColor(value);
  return `#${[r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

const BACKGROUNDS: Record<string, { light: string; dark: string }> = Object.fromEntries(
  ALL_THEMES.map((theme) => [
    theme.id,
    {
      light: backgroundHex(theme.theme.cssVars.light.background),
      dark: backgroundHex(theme.theme.cssVars.dark.background),
    },
  ]),
);

/** JSON safe to place in an inline script. */
function scriptData(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/**
 * Before the first paint: the page's theme-color and background from the palette and appearance
 * it starts in, and the panel's parameters kept where the player options below read them.
 */
function headScript(theme: PlayerTheme): string {
  const data = scriptData({ backgrounds: BACKGROUNDS, ...theme });
  return `  <script>
    // The docs panel's layout and theme (see player-options.ts): the idiom the app believes it
    // runs on, the appearance it is drawn in, and the page's own chrome from the theme it starts
    // in. The backgrounds are compiled from packages/theme's themes at build time.
    (() => {
      const DATA = ${data};
      const params = new URLSearchParams(location.search);
      const theme = params.get("theme");
      const forced = theme === "dark" || theme === "light" ? theme : undefined;
      window.nshDemo = { idiom: params.get("idiom") || undefined, theme: forced, demoKey: DATA.demo };
      // The player reads its demo through NSH Storage (nsh:<app id>:<key> in the browser's
      // localStorage). A page with no demo forgets the last one, so it lists the demos.
      if (DATA.demo) {
        try {
          const demo = params.get("demo");
          if (demo) localStorage.setItem(DATA.demo, demo);
          else localStorage.removeItem(DATA.demo);
        } catch {}
      }
      const read = (key) => {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      };
      let kept = {};
      if (DATA.preferences) {
        try {
          const stored = JSON.parse(read(DATA.preferences) || "null");
          if (stored && typeof stored === "object") kept = stored;
        } catch {}
      }
      let studio;
      if (DATA.studio) {
        try {
          const stored = JSON.parse(read(DATA.studio) || "null");
          if (stored && typeof stored === "object" && (stored.v === undefined || stored.v === 1)) studio = stored;
        } catch {}
      }
      const palette = (Object.hasOwn(DATA.backgrounds, kept.theme) && kept.theme) ||
        (studio && typeof studio.base === "string" && DATA.backgrounds[studio.base] ? studio.base : DATA.base);
      const media = matchMedia("(prefers-color-scheme: dark)");
      let messageMode;
      const mode = () => {
        if (messageMode) return messageMode;
        if (forced) return forced;
        const chosen = DATA.appearance ? read(DATA.appearance) : kept.appearance;
        if (chosen === "light" || chosen === "dark") return chosen;
        return media.matches ? "dark" : "light";
      };
      const color = (next) => {
        const override = studio?.colors?.[next]?.background;
        if (typeof override === "string" && override && !/[;{}<>]/.test(override)) return override;
        return DATA.backgrounds[palette][next];
      };
      for (const stale of document.querySelectorAll('meta[name="theme-color"]')) stale.remove();
      const meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.append(meta);
      const style = document.createElement("style");
      document.head.append(style);
      const root = document.documentElement;
      const paint = () => {
        const next = mode();
        const background = color(next);
        meta.content = background;
        style.textContent = \`html, body { background-color: \${background}; color-scheme: \${next}; }\`;
        root.style.colorScheme = next;
        root.style.backgroundColor = background;
      };
      paint();
      media.addEventListener("change", paint);
      addEventListener("message", (event) => {
        if (event.origin !== location.origin) return;
        const next = event.data?.theme;
        if (next !== "dark" && next !== "light") return;
        messageMode = next;
        paint();
      });
    })();
  </script>
`;
}

/** The runtime's idiom and appearance options: absent, it measures both itself. */
const OPTIONS = [
  "      idiom: window.nshDemo.idiom,",
  '      dark: window.nshDemo.theme === undefined ? undefined : window.nshDemo.theme === "dark",',
].join("\n");

/**
 * The panel's theme switch for a running app: a message from this page (its own origin), so the
 * app changes appearance without a reload. The page chrome's own listener is in the head script.
 */
const LISTENER = `  addEventListener("message", (event) => {
    if (event.origin !== location.origin) return;
    const theme = event.data?.theme;
    if (theme !== "dark" && theme !== "light") return;
    document.documentElement.style.colorScheme = theme;
    player.setDark(theme === "dark");
  });`;

/**
 * The panel's next demo for a running player: kept where the app reads its first one, in case the
 * app has yet to start, and sent as the `demo` event it listens to. The page around the player is
 * told once these messages are taken.
 */
const DEMO_LISTENER = `  if (window.nshDemo.demoKey) {
    addEventListener("message", (event) => {
      if (event.origin !== location.origin || typeof event.data?.demo !== "string") return;
      try {
        localStorage.setItem(window.nshDemo.demoKey, event.data.demo);
      } catch {}
      player.hostEvent("demo", event.data.demo);
    });
    if (parent !== window) parent.postMessage({ player: "ready" }, location.origin);
  }`;

/** The theme the page loaded with, once the app runs (its engine's environment is what reads it). */
const START_THEME = '  if (window.nshDemo.theme) player.setDark(window.nshDemo.theme === "dark");';

/**
 * Make the packaged page take the panel's `?idiom=` and `?theme=`, and a running app's theme from
 * `postMessage({ theme })`.
 *
 * The release template has no entry for either: `nsh package --target web` writes a page whose
 * `createPlayer` passes no `idiom` and no `dark`, and whose runtime then measures the idiom from
 * the browser's pointer (`pointer: fine` and `hover: hover`: always desktop on a mouse) and
 * follows `prefers-color-scheme`. The website's player page has both, and it is built with NSH
 * itself, which this repository does not compile. So the two options are added to the page the
 * installed CLI writes, here and only here. `idiom` and `dark` are the
 * runtime's own options (`nsh.js`'s `createPlayer`); `player.setDark` its own method.
 *
 * Since v0.6.0 the template is a thin shell: the page carries only the app's JSON and a
 * `<script type="module">` naming its start script, `nsh-start.<hash>.js` (a file of its own, so
 * a strict `script-src 'self'` site starts), which holds the `createPlayer` call and what runs
 * around it. The head script stays inline in `index.html`: it must run before the first paint,
 * and this site (GitHub Pages) sends no CSP that would refuse it.
 *
 * The appearance takes both: `dark` keeps the runtime's `prefers-color-scheme` listener from
 * overruling the panel, and `setDark` after the app runs is what the app's `colorScheme()` reads
 * (the engine's environment starts light; `nsh_environment` carries no appearance).
 *
 * Markers are the template's exact text: a `nsh` release that changes them fails the build
 * loudly instead of shipping demos that ignore the panel. A CLI whose template no longer
 * matches these markers needs this file updated in the same change.
 */
export function addPlayerOptions(outDir: string, name: string, theme: PlayerTheme) {
  const index = path.join(outDir, "index.html");
  const html = fs.readFileSync(index, "utf8");
  const head = "</head>";
  // The start script the page loads: its own hashed file since the template thinned.
  const start = html.match(
    /<script type="module" src="(nsh-start\.[0-9a-f]+\.js)"><\/script>/,
  )?.[1];
  if (!html.includes(head) || !start) {
    throw new Error(
      `${name}: the packaged index.html has no ${JSON.stringify(head)} or no nsh-start script: ` +
        "nsh's web template changed, so `apps/website/scripts/player-options.ts` must be updated",
    );
  }
  const startPath = path.join(outDir, start);
  const script = fs.readFileSync(startPath, "utf8");
  const options = '    createPlayer(document.getElementById("app"), {';
  const ready = "  player = loaded;";
  const ran = "  player.preloadSides(app.sides);";
  for (const marker of [options, ready, ran]) {
    if (!script.includes(marker)) {
      throw new Error(
        `${name}: the packaged ${start} has no ${JSON.stringify(marker)}: ` +
          "nsh's web template changed, so `apps/website/scripts/player-options.ts` must be updated",
      );
    }
  }
  // The start script: the player options, the panel's messages, and the theme it started with.
  fs.writeFileSync(
    startPath,
    script
      .replace(options, `${options}\n${OPTIONS}`)
      .replace(ready, `${ready}\n${LISTENER}\n${DEMO_LISTENER}`)
      // Once the app runs: its engine's environment is the one `setDark` writes.
      .replace(ran, `${START_THEME}\n${ran}`),
  );
  // The page: the parameters' reader and the page's starting chrome, before the first paint; and
  // no zoom on focus, which iOS Safari does for an input under 16 points (NSH's are 14) — pinching
  // still zooms.
  const viewport = /<meta name="viewport" content="([^"]*)">/;
  const headScriptHtml = headScript(theme);
  fs.writeFileSync(
    index,
    html
      .replace(viewport, (tag, content: string) =>
        content.includes("maximum-scale")
          ? tag
          : tag.replace(content, `${content}, maximum-scale=1`),
      )
      .replace(head, `${headScriptHtml}${head}`),
  );
}
