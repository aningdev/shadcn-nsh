/**
 * Turns the wordmark and the social card's lines into outlines (`brand/outlines.json`), so no asset
 * depends on a font being installed. Run once when the words or the typeface change; the fonts are
 * Geist and Geist Mono (OFL-1.1, https://github.com/vercel/geist-font), passed in, not kept here.
 *
 *   bun scripts/brand/outline.ts <GeistMono-SemiBold.otf> <Geist-Medium.otf>
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { type Font, parse } from "opentype.js";

const [monoPath, sansPath] = process.argv.slice(2);
if (!monoPath || !sansPath) {
  console.error("usage: bun scripts/brand/outline.ts <GeistMono-SemiBold.otf> <Geist-Medium.otf>");
  process.exit(1);
}
const load = async (file: string): Promise<Font> => {
  const bytes = await readFile(file);
  return parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
};
const mono = await load(monoPath);
const sans = await load(sansPath);

/** One run of text at size 100, its baseline at y = 0. */
function run(font: Font, text: string, x = 0) {
  return { d: font.getPath(text, x, 0, 100).toPathData(2), width: font.getAdvanceWidth(text, 100) };
}

const name = run(mono, "shadcn");
const suffix = run(mono, "-nsh", name.width);
const outlines = {
  wordmark: {
    name: name.d,
    suffix: suffix.d,
    width: name.width + suffix.width,
    // The tallest letters (h, d) reach this far above the baseline.
    ascent: -mono.getPath("shadcn-nsh", 0, 0, 100).getBoundingBox().y1,
  },
  tagline: run(sans, "Native UI for NSH, copied into your app like shadcn/ui"),
  themes: run(sans, "5 built-in themes: NSH Gallery · shadcn · Apple · Material · WinUI"),
  platforms: run(sans, "macOS · iOS · Windows · Android · Linux · Web"),
};
const out = path.join(import.meta.dir, "../../brand/outlines.json");
await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(outlines, null, 2) + "\n");
console.log(`wrote ${path.relative(process.cwd(), out)}`);
