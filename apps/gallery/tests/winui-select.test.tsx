import { inflateSync } from "zlib";

import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The field's face and edge: a faint line around it and a stronger one under it.
const WINUI = {
  light: {
    rest: "#ffffffff",
    hover: "#f9f9f980",
    side: "#dbdbdbff",
    bottom: "#868686ff",
    text: "#1a1a1aff",
  },
  dark: {
    rest: "#2e2e2eff",
    hover: "#ffffff15",
    side: "#3d3d3dff",
    bottom: "#9a9a9aff",
    text: "#ffffffff",
  },
} as const;

for (const scheme of ["light", "dark"] as const) {
  test(`the WinUI select trigger has the field's face, edge and geometry, ${scheme}`, async () => {
    const app = await openGallery("./winui-select.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    const want = WINUI[scheme];
    const edges = [want.side, want.side, want.bottom, want.side];
    const style = app.viewStyle("id:select");
    expect(style?.cornerRadii).toEqual([4, 4, 4, 4]);
    expect(style?.borderWidths).toEqual([1, 1, 1, 1]);
    expect(style?.borderColors).toEqual(edges);
    expect(style?.backgroundColor).toBe(want.rest);
    expect(style?.boxShadow ?? []).toEqual([]);
    expect(app.layout("id:select")?.height).toBe(32);
    expect(app.layout("id:button-outline")?.height).toBe(32);
    // 12 in, past the 1-point edge: 2 more than an input's text.
    const text = app.layout("id:select >> text:Email");
    expect((text?.x ?? 0) - (app.layout("id:select")?.x ?? 0)).toBe(13);
    expect(app.spanStyle("id:select >> text:Email").fontSize).toBe(14);
    expect(app.spanStyle("id:select >> text:Email").color).toBe(want.text);

    await app.hover("id:select");
    const hovered = app.viewStyle("id:select");
    expect(hovered?.backgroundColor).toBe(want.hover);
    expect(hovered?.borderColors).toEqual(edges);
  });

  test(`the WinUI select's keyboard focus is the field's 2-point accent line, ${scheme}`, async () => {
    const app = await openGallery("./winui-select.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    await app.keyboard.press("Tab");
    const focused = app.viewStyle("id:select");
    expect(focused?.borderWidths).toEqual([1, 1, 2, 1]);
    expect(focused?.borderColors?.[0]).toBe(WINUI[scheme].side);
    expect(focused?.borderColors?.[2]).not.toBe(WINUI[scheme].bottom);
  });
}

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

const rgb = (image: Picture, x: number, y: number) => {
  const at = (Math.round(y) * image.width + Math.round(x)) * image.channels;
  return [image.pixels[at], image.pixels[at + 1], image.pixels[at + 2]];
};

const distance = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const hexRgb = (hex: string) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

for (const scheme of ["light", "dark"] as const) {
  test(`the WinUI select chevron is drawn in the muted ink, ${scheme}`, async () => {
    const app = await openGallery("./winui-select.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    let png: Uint8Array;
    try {
      png = await app.screenshot();
    } catch {
      // Headless runs draw no picture; a real platform (`nsh test --target macos`) reads the ink.
      return;
    }
    const image = picture(png);
    const state = app.window("main").state();
    if (!state) throw new Error("no window");
    const scale = image.width / state.contentBounds.size.width;
    const trigger = app.layout("id:select");
    const probe = app.layout("id:chevron-ink-probe");
    if (!trigger || !probe) throw new Error("the trigger and ink probe are on screen");
    const muted = rgb(
      image,
      (probe.x + probe.width / 2) * scale,
      (probe.y + probe.height / 2) * scale,
    );
    const foreground = hexRgb(app.spanStyle("id:select >> text:Email").color);
    // The chevron is 12 square, 10 in from the trigger's end edge and vertically centred.
    const left = (trigger.x + trigger.width - 10 - 12) * scale;
    const top = (trigger.y + (trigger.height - 12) / 2) * scale;
    const size = 12 * scale;
    let toMuted = Infinity;
    let toForeground = Infinity;
    for (let y = Math.ceil(top); y < Math.floor(top + size); y++) {
      for (let x = Math.ceil(left); x < Math.floor(left + size); x++) {
        const pixel = rgb(image, x, y);
        toMuted = Math.min(toMuted, distance(pixel, muted));
        toForeground = Math.min(toForeground, distance(pixel, foreground));
      }
    }
    expect(toMuted).toBeLessThan(8);
    expect(toMuted).toBeLessThan(toForeground);
  });
}
