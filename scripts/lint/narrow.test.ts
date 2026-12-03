import { describe, expect, test } from "bun:test";
import { deflateSync } from "node:zlib";

import { decodePng, overflow, type Picture } from "./narrow";

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Uint8Array): number => {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

/** One PNG chunk: length, type, data, CRC. */
const chunk = (type: string, data: Uint8Array): Uint8Array => {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i += 1) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
};

const concat = (parts: Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
};

/** The Paeth predictor the PNG spec names (and `decodePng` undoes). */
const paeth = (left: number, up: number, upLeft: number): number => {
  const p = left + up - upLeft;
  const pa = Math.abs(p - left);
  const pb = Math.abs(p - up);
  const pc = Math.abs(p - upLeft);
  return pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
};

interface PngOptions {
  width: number;
  height: number;
  /** 2 (RGB) or 6 (RGBA). */
  colorType: 2 | 6;
  /** 8 or 16; a 16-bit sample is two big-endian bytes. */
  bitDepth: 8 | 16;
  /** The unfiltered samples of each row, top to bottom. */
  rows: number[][];
  /** One filter per row (0 None, 1 Sub, 2 Up, 3 Average, 4 Paeth). */
  filters: number | number[];
  interlace?: 0 | 1;
}

/** Encodes a PNG with the given filters, the way a screenshot tool would. */
const png = ({ width, height, colorType, bitDepth, rows, filters, interlace = 0 }: PngOptions) => {
  const bpp = (colorType === 6 ? 4 : 3) * (bitDepth === 16 ? 2 : 1);
  const raw: number[] = [];
  for (let y = 0; y < height; y += 1) {
    const row = rows[y]!;
    const prior = y > 0 ? rows[y - 1]! : null;
    const filter = Array.isArray(filters) ? filters[y]! : filters;
    raw.push(filter);
    for (let x = 0; x < row.length; x += 1) {
      const left = x >= bpp ? row[x - bpp]! : 0;
      const up = prior ? prior[x]! : 0;
      const upLeft = prior && x >= bpp ? prior[x - bpp]! : 0;
      const predictor =
        filter === 0
          ? 0
          : filter === 1
            ? left
            : filter === 2
              ? up
              : filter === 3
                ? (left + up) >> 1
                : paeth(left, up, upLeft);
      raw.push((row[x]! - predictor) & 0xff);
    }
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = bitDepth;
  header[9] = colorType;
  header[12] = interlace;
  return concat([
    new Uint8Array(SIGNATURE),
    chunk("IHDR", header),
    chunk("IDAT", new Uint8Array(deflateSync(Uint8Array.from(raw)))),
    chunk("IEND", new Uint8Array()),
  ]);
};

/** `width * height` pixels of `channels` samples each, from a callback. */
const pixels = (
  width: number,
  height: number,
  channels: number,
  sample: (x: number, y: number, c: number) => number,
): number[][] =>
  Array.from({ length: height }, (_, y) =>
    Array.from({ length: width * channels }, (_, i) =>
      sample(Math.floor(i / channels), y, i % channels),
    ),
  );

/** A row of one colour, `width` pixels wide. */
const solid = (width: number, color: number[]): number[] =>
  Array.from({ length: width }, () => color).flat();

describe("decodePng", () => {
  test("decodes an 8-bit RGB picture", () => {
    const rows = [solid(2, [10, 20, 30]), solid(2, [40, 50, 60])];
    const picture = decodePng(
      png({ width: 2, height: 2, colorType: 2, bitDepth: 8, rows, filters: 0 }),
    );
    expect([picture.width, picture.height, picture.channels]).toEqual([2, 2, 3]);
    expect([...picture.data]).toEqual([...rows[0]!, ...rows[1]!]);
  });

  test("decodes an 8-bit RGBA picture and keeps the alpha channel", () => {
    const rows = [solid(3, [1, 2, 3, 4]), solid(3, [5, 6, 7, 8])];
    const picture = decodePng(
      png({ width: 3, height: 2, colorType: 6, bitDepth: 8, rows, filters: 0 }),
    );
    expect([picture.width, picture.height, picture.channels]).toEqual([3, 2, 4]);
    expect([...picture.data]).toEqual([...rows[0]!, ...rows[1]!]);
  });

  test("undoes every filter: None, Sub, Up, Average, Paeth", () => {
    const rows = pixels(4, 5, 3, (x, y, c) => (x * 37 + y * 53 + c * 11) & 0xff);
    for (const filter of [0, 1, 2, 3, 4]) {
      const picture = decodePng(
        png({ width: 4, height: 5, colorType: 2, bitDepth: 8, rows, filters: filter }),
      );
      expect({ filter, data: [...picture.data] }).toEqual({ filter, data: rows.flat() });
    }
    const mixed = decodePng(
      png({ width: 4, height: 5, colorType: 2, bitDepth: 8, rows, filters: [0, 1, 2, 3, 4] }),
    );
    expect([...mixed.data]).toEqual(rows.flat());
  });

  test("keeps the high byte of a 16-bit sample", () => {
    // RGB 16-bit: two samples wide, one row, values 0xAB12 / 0x34CD / 0x56EF per pixel.
    const rows = [[0xab, 0x12, 0x34, 0xcd, 0x56, 0xef, 0x00, 0xff, 0x80, 0x01, 0x7f, 0xfe]];
    const picture = decodePng(
      png({ width: 2, height: 1, colorType: 2, bitDepth: 16, rows, filters: 0 }),
    );
    expect(picture.channels).toBe(3);
    expect([...picture.data]).toEqual([0xab, 0x34, 0x56, 0x00, 0x80, 0x7f]);
  });

  test("undoes a filter over 16-bit samples (the sub filter steps by pixel, not by byte)", () => {
    const rows = [
      [0x00, 0x10, 0x20, 0x30, 0x40, 0x50, 0x00, 0x90, 0xa0, 0xb0, 0xc0, 0xd0],
      [0x12, 0x34, 0x56, 0x78, 0x9a, 0xbc, 0xde, 0xf0, 0x11, 0x22, 0x33, 0x44],
    ];
    for (const filter of [1, 2, 3, 4]) {
      const picture = decodePng(
        png({ width: 2, height: 2, colorType: 2, bitDepth: 16, rows, filters: filter }),
      );
      expect({ filter, data: [...picture.data] }).toEqual({
        filter,
        data: [0x00, 0x20, 0x40, 0x00, 0xa0, 0xc0, 0x12, 0x56, 0x9a, 0xde, 0x11, 0x33],
      });
    }
  });

  test("rejects a file that is not a PNG", () => {
    expect(() => decodePng(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0]))).toThrow(
      "not a PNG",
    );
    expect(() => decodePng(new Uint8Array(4))).toThrow("not a PNG");
  });

  test("rejects an interlaced PNG", () => {
    const rows = [solid(1, [0, 0, 0])];
    const bytes = png({
      width: 1,
      height: 1,
      colorType: 2,
      bitDepth: 8,
      rows,
      filters: 0,
      interlace: 1,
    });
    expect(() => decodePng(bytes)).toThrow("interlace 1");
  });

  test("rejects a colour type it cannot decode", () => {
    const bytes = png({
      width: 1,
      height: 1,
      colorType: 2,
      bitDepth: 8,
      rows: [[0, 0, 0]],
      filters: 0,
    });
    // Palette (3) is one `decodePng` refuses: no RGB samples to read.
    bytes[8 + 8 + 9] = 3;
    expect(() => decodePng(bytes)).toThrow("color type 3");
  });
});

/** A page-coloured picture of `width` × `height`, with pixels drawn by `paint`. */
const page = (
  width: number,
  height: number,
  paint: (x: number, y: number) => number[] | null = () => null,
): Picture => {
  const channels = 3;
  const data = new Uint8Array(width * height * channels);
  const colour = [250, 250, 250];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = paint(x, y) ?? colour;
      for (let c = 0; c < channels; c += 1) data[(y * width + x) * channels + c] = pixel[c]!;
    }
  }
  return { width, height, channels, data };
};

describe("overflow", () => {
  test("leaves a demo whose right margin is bare page", () => {
    expect(overflow(page(40, 20))).toEqual([]);
  });

  test("reads only the 16 points before the right edge", () => {
    // A mark at x 20 is inside the page; the band starts at 40 - 16 = 24.
    expect(overflow(page(40, 5, (x) => (x === 20 ? [0, 0, 0] : null)))).toEqual([]);
    expect(overflow(page(40, 5, (x) => (x === 24 ? [0, 0, 0] : null)))).toEqual([[0, 4]]);
  });

  test("merges consecutive rows into one [first, last] run", () => {
    const picture = page(40, 12, (_x, y) => ((y >= 2 && y <= 6) || y === 9 ? [10, 10, 10] : null));
    expect(overflow(picture)).toEqual([
      [2, 6],
      [9, 9],
    ]);
  });

  test("ignores antialiasing jitter within DELTA", () => {
    // The bottom-right pixel stays page, so it is still the colour read.
    const corner = (x: number, y: number) =>
      x === 39 && y === 3 ? null : ([245, 252, 249] as number[]);
    expect(overflow(page(40, 4, corner))).toEqual([]);
    const beyond = (x: number, y: number) =>
      x === 39 && y === 3 ? null : ([250, 250, 237] as number[]);
    expect(overflow(page(40, 4, beyond))).toEqual([[0, 3]]);
  });

  test("reads the page colour from the bottom-right pixel", () => {
    const picture = page(40, 6, (x, y) => (x === 39 && y === 5 ? [30, 30, 30] : null));
    // The page colour is the dark pixel, so every row reads as a mark.
    expect(overflow(picture)).toEqual([[0, 5]]);
  });
});
