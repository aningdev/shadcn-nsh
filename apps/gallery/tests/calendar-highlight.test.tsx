import { inflateSync } from "zlib";

import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// A calendar day's square is a view inside `nsh/base`'s item, with no role and no testID: `viewStyle`
// reports the item, not the square, so the fill is read from the drawn window instead. Only a real
// platform draws one (`nsh test --target macos`); a headless run skips the comparison out loud.
// The day's square takes the list's transient highlight, which differs from its selected fill.

type Picture = { width: number; height: number; channels: number; pixels: Uint8Array };

/** The pixels of an 8-bit, non-interlaced PNG, unfiltered (RGBA or RGB). */
function picture(png: Uint8Array): Picture {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let width = 0;
  let height = 0;
  let channels = 0;
  const parts: Uint8Array[] = [];
  for (let pos = 8; pos < png.length;) {
    const length = view.getUint32(pos);
    const type = String.fromCharCode(png[pos + 4], png[pos + 5], png[pos + 6], png[pos + 7]);
    const data = png.subarray(pos + 8, pos + 8 + length);
    if (type === "IHDR") {
      width = view.getUint32(pos + 8);
      height = view.getUint32(pos + 12);
      const depth = png[pos + 16];
      const color = png[pos + 17];
      const interlace = png[pos + 20];
      if (depth !== 8 || interlace !== 0) throw new Error(`unsupported PNG: ${depth}/${interlace}`);
      channels = color === 6 ? 4 : color === 2 ? 3 : 0;
      if (!channels) throw new Error(`unsupported PNG color: ${color}`);
    } else if (type === "IDAT") parts.push(data);
    else if (type === "IEND") break;
    pos += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const stride = width * channels;
  const pixels = new Uint8Array(stride * height);
  let at = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[at++];
    const row = y * stride;
    const before = row - stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? pixels[row + x - channels] : 0;
      const up = y > 0 ? pixels[before + x] : 0;
      const corner = x >= channels && y > 0 ? pixels[before + x - channels] : 0;
      let value = raw[at++];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - corner;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - corner);
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : corner;
      } else if (filter !== 0) throw new Error(`unsupported PNG filter: ${filter}`);
      pixels[row + x] = value & 0xff;
    }
  }
  return { width, height, channels, pixels };
}

/** The RGB of a point, in screenshot pixels. */
const rgb = (image: Picture, x: number, y: number) => {
  const at = (Math.round(y) * image.width + Math.round(x)) * image.channels;
  return [image.pixels[at], image.pixels[at + 1], image.pixels[at + 2]];
};

test("a focused calendar day takes the list's highlight fill", async () => {
  const app = await openGallery("./calendar-highlight.fixture.tsx", { clock: {} });
  // The header's two arrows and two toggles, then the grid, which lands on the selected day.
  for (let i = 0; i < 5; i++) await app.keyboard.press("tab");
  // Two days to the right: the keys move the day without choosing it, off the selected day's
  // `primary` square and onto the transient highlight.
  await app.keyboard.press("right");
  await app.keyboard.press("right");
  let png: Uint8Array;
  try {
    await app.clock!.runFor(120);
    png = await app.screenshot();
  } catch {
    console.log("calendar highlight: no picture on this target — run with --target macos");
    return;
  }
  const image = picture(png);
  const state = app.window("main").state();
  if (!state) throw new Error("no window");
  const scale = image.width / state.contentBounds.size.width;

  // A day's square inside its item: left of the number, away from the edge.
  const day = app.layout("role:button[2026-03-12]");
  const free = app.layout("role:button[2026-03-13]");
  // Theme fill probes: the transient highlight and the persistent selected fill.
  const highlightProbe = app.layout("id:highlight-probe");
  const selectedProbe = app.layout("id:selected-probe");
  if (!day || !free || !highlightProbe || !selectedProbe)
    throw new Error("the day and the probes are on screen");
  const at = (box: typeof day, dx: number) =>
    rgb(image, (box.x + box.width / 2 + dx) * scale, (box.y + box.height / 2) * scale);

  const highlight = rgb(
    image,
    (highlightProbe.x + highlightProbe.width / 2) * scale,
    (highlightProbe.y + highlightProbe.height / 2) * scale,
  );
  const selected = rgb(
    image,
    (selectedProbe.x + selectedProbe.width / 2) * scale,
    (selectedProbe.y + selectedProbe.height / 2) * scale,
  );
  expect(highlight).not.toEqual(selected);
  expect(at(day, -10)).toEqual(highlight);
  expect(at(day, -10)).not.toEqual(selected);
  expect(at(free, -10)).not.toEqual(highlight);
});
