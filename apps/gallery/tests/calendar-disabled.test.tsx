import { inflateSync } from "zlib";

import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The selected ends and middle band of a range carry their fill on views inside `nsh/base`'s
// item, which `viewStyle` cannot read: the fill is read from the drawn window. Only a real
// platform draws one (`nsh test --target macos`); a headless run skips the comparison out loud.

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

test("a disabled selected day keeps selected ink and takes the disabled fade", async () => {
  const app = await openGallery("./calendar-disabled.fixture.tsx");
  const ink = (text: string) => app.spanStyle(`id:calendar >> text:${text}`).color;
  const fade = (text: string) => app.viewStyle(`id:calendar >> text:${text}`)?.effectiveOpacity;

  // The disabled end of the range keeps the selected ink (not the muted disabled ink), while the
  // disabled day outside the range stays muted; both fade, and the enabled end does not.
  expect(ink("14")).toBe(ink("10"));
  expect(ink("14")).not.toBe(ink("16"));
  expect(fade("14")).toBe(0.5);
  expect(fade("12")).toBe(0.5);
  expect(fade("10")).toBe(1);
  expect(fade("16")).toBe(0.5);
});

test("a disabled selected day and range band dim as a whole and take no transient fill", async () => {
  const app = await openGallery("./calendar-disabled.fixture.tsx", { clock: {} });
  let png: Uint8Array;
  try {
    await app.clock!.runFor(120);
    png = await app.screenshot();
  } catch {
    console.log("calendar disabled: no picture on this target — run with --target macos");
    return;
  }
  const image = picture(png);
  const state = app.window("main").state();
  if (!state) throw new Error("no window");
  const scale = image.width / state.contentBounds.size.width;

  const day = (date: string) => {
    const box = app.layout(`id:calendar >> role:button[${date}]`);
    if (!box) throw new Error(`the day ${date} is on screen`);
    return box;
  };
  const at = (box: NonNullable<ReturnType<typeof app.layout>>, dx: number) =>
    rgb(image, (box.x + box.width / 2 + dx) * scale, (box.y + box.height / 2) * scale);

  // Left of the number, away from the edge: the selected end's fill and a band day's fill.
  const start = at(day("2026-03-10"), -10);
  const disabledEnd = at(day("2026-03-14"), -10);
  const disabledBand = at(day("2026-03-11"), -10);
  const otherDisabledBand = at(day("2026-03-12"), -10);
  const enabledBand = at(day("2026-03-13"), -10);
  const disabledFree = at(day("2026-03-16"), -10);
  const free = at(day("2026-03-17"), -10);

  // The disabled end keeps a selected fill (distinct from the band and the popup behind it), dimmed
  // against the enabled end. The band itself dims: a disabled middle day is darker than the enabled
  // middle day's undimmed quiet fill, while a disabled day outside the range keeps the plain popup
  // behind it.
  expect(disabledEnd).not.toEqual(start);
  expect(disabledEnd).not.toEqual(disabledBand);
  expect(disabledEnd).not.toEqual(free);
  expect(disabledBand).not.toEqual(enabledBand);
  expect(disabledBand).toEqual(otherDisabledBand);
  expect(disabledFree).toEqual(free);

  // Hovering a disabled day changes neither the selected end's fill, the dimmed band nor the
  // plain surface outside the range.
  await app.hover("role:button[2026-03-14]");
  await app.clock!.runFor(120);
  const hovered = picture(await app.screenshot());
  const hoveredAt = (box: NonNullable<ReturnType<typeof app.layout>>, dx: number) =>
    rgb(hovered, (box.x + box.width / 2 + dx) * scale, (box.y + box.height / 2) * scale);
  expect(hoveredAt(day("2026-03-14"), -10)).toEqual(disabledEnd);
  expect(hoveredAt(day("2026-03-11"), -10)).toEqual(disabledBand);
  expect(hoveredAt(day("2026-03-16"), -10)).toEqual(disabledFree);
});
