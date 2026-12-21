/**
 * Builds every brand asset from the one mark: the four facets of a control, each corner rounder than
 * the last and the last one a circle in NSH's citrus. One component, each platform's geometry.
 * Outlines come from `brand/outlines.json` (`outline.ts`), so nothing here needs a font.
 *
 *   bun run brand:build
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { Resvg } from "@resvg/resvg-js";

const root = path.join(import.meta.dir, "../..");
const brand = path.join(root, "brand");

/** Ink and paper for light and dark grounds; citrus is NSH's (its logo's fill), the deeper one its light-theme text. */
export const colors = {
  ink: "#18181B",
  inkDark: "#F4F4F5",
  paperDark: "#0B0B0D",
  muted: "#A1A1AA",
  citrus: "#A9D63F",
  citrusText: "#4A840A",
} as const;

const outlines = JSON.parse(await readFile(path.join(brand, "outlines.json"), "utf8")) as {
  wordmark: { name: string; suffix: string; width: number; ascent: number };
  tagline: { d: string; width: number };
  platforms: { d: string; width: number };
};

/**
 * The mark on its 64-unit grid; its shapes span 6 to 58: four 21-unit facets with a 10-unit gap,
 * so the ground between them reads as clearly as the facets do.
 */
const MARK_BOX = { min: 6, size: 52 };
function mark(ink: string, dot: string, inkClass = "") {
  const c = inkClass ? ` class="${inkClass}"` : "";
  return [
    `<rect${c} x="6" y="6" width="21" height="21" fill="${ink}"/>`,
    `<rect${c} x="37" y="6" width="21" height="21" rx="4.5" fill="${ink}"/>`,
    `<rect${c} x="6" y="37" width="21" height="21" rx="8" fill="${ink}"/>`,
    `<circle cx="47.5" cy="47.5" r="10.5" fill="${dot}"/>`,
  ].join("");
}

/** The mark scaled to `size` with its top-left at (x, y). */
function placeMark(x: number, y: number, size: number, ink: string, dot: string) {
  const s = size / MARK_BOX.size;
  const t = (v: number) => +(v - MARK_BOX.min * s).toFixed(3);
  return `<g transform="translate(${t(x)} ${t(y)}) scale(${+s.toFixed(5)})">${mark(ink, dot)}</g>`;
}

const svg = (w: number, h: number, body: string, label = "shadcn-nsh") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>\n`;

/** Mark (80 tall), a gap, then the wordmark centred on it. */
function lockup(ink: string, suffix: string) {
  const markSize = 80;
  const gap = 24;
  const scale = 0.84;
  const ascent = outlines.wordmark.ascent * scale;
  const baseline = (markSize + ascent) / 2;
  const width = markSize + gap + outlines.wordmark.width * scale;
  const text = `<g transform="translate(${markSize + gap} ${baseline}) scale(${scale})"><path d="${outlines.wordmark.name}" fill="${ink}"/><path d="${outlines.wordmark.suffix}" fill="${suffix}"/></g>`;
  return {
    width: Math.ceil(width),
    height: markSize,
    body: placeMark(0, 0, markSize, ink, colors.citrus) + text,
  };
}

function png(svgText: string, width: number) {
  return new Resvg(svgText, { fitTo: { mode: "width", value: width } }).render().asPng();
}

const out: Record<string, string | Uint8Array> = {};

// The mark alone, for light and dark grounds.
out["mark.svg"] = svg(
  52,
  52,
  `<g transform="translate(-6 -6)">${mark(colors.ink, colors.citrus)}</g>`,
);
out["mark-dark.svg"] = svg(
  52,
  52,
  `<g transform="translate(-6 -6)">${mark(colors.inkDark, colors.citrus)}</g>`,
);

// Mark and wordmark.
for (const [name, ink, suffix] of [
  ["lockup.svg", colors.ink, colors.citrusText],
  ["lockup-dark.svg", colors.inkDark, colors.citrus],
] as const) {
  const l = lockup(ink, suffix);
  out[name] = svg(l.width, l.height, l.body);
}

// App icons (nsh.json `icon`): full-bleed for the platforms that mask or fill it, inset for macOS
// (824 of 1024), and Android's adaptive layers (artwork inside the 264-pixel safe circle of 432).
const tile = (x: number, size: number, rx: number) =>
  `<rect x="${x}" y="${x}" width="${size}" height="${size}" rx="${rx}" fill="${colors.ink}"/>`;
out["icon.svg"] = svg(
  1024,
  1024,
  tile(0, 1024, 0) + placeMark(256, 256, 512, colors.inkDark, colors.citrus),
);
out["icon-macos.svg"] = svg(
  1024,
  1024,
  tile(100, 824, 185) + placeMark(307, 307, 410, colors.inkDark, colors.citrus),
);
const fg = svg(432, 432, placeMark(108, 108, 216, colors.inkDark, colors.citrus));
const mono = svg(432, 432, placeMark(108, 108, 216, "#FFFFFF", "#FFFFFF"));
out["icon-android-foreground.png"] = png(fg, 432);
out["icon-android-monochrome.png"] = png(mono, 432);

// The social card (Open Graph, the repository's preview): 1200 by 630 on the dark ground.
{
  const l = lockup(colors.inkDark, colors.citrus);
  const s = 1.5;
  const line = (d: string, x: number, y: number, size: number, fill: string) =>
    `<path transform="translate(${x} ${y}) scale(${size / 100})" d="${d}" fill="${fill}"/>`;
  const card = svg(
    1200,
    630,
    `<rect width="1200" height="630" fill="${colors.paperDark}"/>` +
      `<g transform="translate(96 180) scale(${s})">${l.body}</g>` +
      line(outlines.tagline.d, 96, 400, 40, colors.inkDark) +
      line(outlines.platforms.d, 96, 460, 30, colors.muted),
  );
  out["social.svg"] = card;
  out["social.png"] = png(card, 1200);
}

await mkdir(brand, { recursive: true });
for (const [name, data] of Object.entries(out)) await writeFile(path.join(brand, name), data);

// The docs site's favicon: the mark, its ink following the browser's scheme.
const favicon = svg(
  52,
  52,
  `<style>.ink{fill:${colors.ink}}@media (prefers-color-scheme:dark){.ink{fill:${colors.inkDark}}}</style><g transform="translate(-6 -6)">${mark("", colors.citrus, "ink").replaceAll(' fill=""', "")}</g>`,
);
await writeFile(path.join(root, "apps/website/public/favicon.svg"), favicon);
await writeFile(path.join(root, "apps/website/public/social.png"), out["social.png"]);
// The site's header and home page draw the mark and the lockup from public/brand/.
const siteBrand = path.join(root, "apps/website/public/brand");
await mkdir(siteBrand, { recursive: true });
for (const name of ["mark.svg", "mark-dark.svg", "lockup.svg", "lockup-dark.svg"]) {
  await writeFile(path.join(siteBrand, name), out[name] as string);
}

console.log(
  `wrote ${Object.keys(out).length} files in brand/, favicon.svg and social.png in apps/website/public/`,
);
