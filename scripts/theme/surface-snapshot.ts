/**
 * Dev script: dump what the theme runtime compiles for every surface, so a runtime refactor can
 * prove it changed nothing. Not wired into package scripts or CI.
 *
 *   bun scripts/theme/surface-snapshot.ts --out /tmp/surfaces.json
 *
 * For every built-in theme (plus a few synthetic material sets), in both appearances and across
 * platforms (macos / ios / windows / android), it records the compiled `surface()`, `surfaceBody()`
 * and `surfaceShadow()` of each of the 9 roles and every resolved control (which carries each
 * control face that names a surface): the style object, ink and platform props. Run it before and
 * after a refactor and diff the two files; they must be byte-identical when the refactor is meant
 * to change nothing.
 *
 * The runtime reads NSH, so this script installs the same minimal reactive NSH mock the runtime
 * tests use before importing it.
 */
import { mock } from "bun:test";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

import {
  defineTheme,
  type AppTheme,
  type NshThemeFile,
  type SurfaceRole,
} from "../../packages/theme/schema";
import { ALL_THEMES } from "../../packages/theme/themes";
import { nshGallery } from "../../packages/theme/themes";
import { SYNTHETIC_SETS } from "./surface-snapshot-inputs";

type Listener = () => void;
let currentFlush: Listener | null = null;

function makeSignal<T>(initial: T) {
  let value = initial;
  const listeners = new Set<Listener>();
  const getter = (() => {
    if (currentFlush) listeners.add(currentFlush);
    return value;
  }) as (() => T) & { set(next: T): void };
  getter.set = (next: T) => {
    if (Object.is(value, next)) return;
    value = next;
    for (const fn of [...listeners]) fn();
  };
  return getter;
}

function makeComputed<T>(fn: () => T): () => T {
  let dirty = true;
  let cached: T;
  const markDirty = () => {
    dirty = true;
  };
  return () => {
    if (dirty) {
      const prev = currentFlush;
      currentFlush = markDirty;
      try {
        cached = fn();
        dirty = false;
      } finally {
        currentFlush = prev;
      }
    }
    return cached;
  };
}

function runEffect(fn: () => void | (() => void)): void {
  let cleanup: void | (() => void);
  const run = () => {
    if (typeof cleanup === "function") cleanup();
    const prev = currentFlush;
    currentFlush = run;
    try {
      cleanup = fn();
    } finally {
      currentFlush = prev;
    }
  };
  run();
}

const colorSchemeSig = makeSignal<"light" | "dark">("light");

const pixelRatioSig = makeSignal(2);

const platform = { os: "macos", desktop: true, idiom: "desktop" };
let activeThemeFile: NshThemeFile = nshGallery.theme;

await mock.module("nsh", () => ({
  platform,
  colorScheme: () => colorSchemeSig(),
  pixelRatio: () => pixelRatioSig(),
  signal: <T>(initial: T) => makeSignal(initial),
  computed: <T>(fn: () => T) => makeComputed(fn),
  effect: (fn: () => void | (() => void)) => runEffect(fn),
  setTheme: (theme: NshThemeFile | null) => {
    activeThemeFile = theme ?? nshGallery.theme;
  },
  token: (name: string) => {
    const mode = colorSchemeSig();
    if (name in activeThemeFile.cssVars.theme) {
      const raw = activeThemeFile.cssVars.theme[name];
      if (name.startsWith("radius")) return Number.parseFloat(raw ?? "0");
      return raw;
    }
    return activeThemeFile.cssVars[mode][name];
  },
  createAnimatedValue: (initial = 0) => ({ value: initial }),
  Easing: {
    out: (f: unknown) => f,
    in: (f: unknown) => f,
    inOut: (f: unknown) => f,
    cubic: (t: number) => t,
    bezier: () => (t: number) => t,
  },
}));

const { selectTheme, activeSpec } = await import("../../packages/theme/runtime/state");
const surfaces = await import("../../packages/theme/runtime/surfaces");
const { control } = await import("../../packages/theme/runtime/controls");

const ROLES: readonly SurfaceRole[] = [
  "card",
  "chrome",
  "raised",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
];

/** Keys left out of the dump: the platform material payload is not part of the surface spec. */
const SKIPPED: ReadonlySet<string> = new Set(["material"]);

/** Stable serialization: sorted keys, functions and animated nodes by name, shader sources by hash. */
function plain(value: unknown): unknown {
  if (typeof value === "function") return "[fn]";
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => plain(v));
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(value).sort()) {
    const v = (value as Record<string, unknown>)[k];
    if (v === undefined) continue;
    if (SKIPPED.has(k)) continue;
    out[k] = plain(v);
  }
  return out;
}

function dumpSurface(s: ReturnType<typeof surfaces.surface>) {
  return plain({ style: s.style, ink: s.ink, platformProps: s.platformProps });
}

function dumpTheme(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const role of ROLES) {
    out["role:" + role] = {
      surface: dumpSurface(surfaces.surface(role)),
      body: dumpSurface(surfaces.surfaceBody(role)),
      shadow: plain(surfaces.surfaceShadow(role)),
      edgeLine: surfaces.surfaceHasEdgeLine(role),
      translucent: surfaces.surfaceIsTranslucent(role),
    };
  }
  for (const name of Object.keys(activeSpec().controls)) {
    try {
      out["control:" + name] = plain((control as (n: string) => unknown)(name));
    } catch (error) {
      out["control:" + name] = "throws: " + String(error);
    }
  }
  return out;
}

const themes: AppTheme[] = [...ALL_THEMES];
SYNTHETIC_SETS.forEach((set, index) => {
  themes.push(
    defineTheme({
      extends: nshGallery.spec,
      id: "synthetic-" + index,
      label: "synthetic " + index,
      surfaces: set,
    }),
  );
});

const result: Record<string, unknown> = {};
for (const os of ["macos", "ios", "windows", "android"]) {
  for (const mode of ["light", "dark"] as const) {
    platform.os = os;
    colorSchemeSig.set(mode);
    for (const theme of themes) {
      selectTheme(null);
      selectTheme(theme);
      const key = [theme.id, os, mode].join(" | ");
      result[key] = dumpTheme();
    }
  }
}

const out = process.argv.includes("--out")
  ? process.argv[process.argv.indexOf("--out") + 1]
  : undefined;
const json = JSON.stringify(result, null, 1);
if (out) writeFileSync(out, json + "\n");
else process.stdout.write(json + "\n");
console.error(
  `surface snapshot: ${Object.keys(result).length} configurations, ${json.length} bytes, sha1 ${createHash("sha1").update(json).digest("hex")}`,
);
