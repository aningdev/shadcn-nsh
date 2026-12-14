import { expect, open, test } from "nsh/test";

// The on-state label reads on its face in every built-in theme and appearance: the face (a fill,
// composited over white or black when it is translucent — a `tint`'s wash is) and the label's ink
// hold WCAG text contrast.
const themes = ["build-time", "nsh-gallery", "shadcn", "solid-glass", "apple", "material", "winui"];
const variants = ["default", "outline", "tint"];
const TEXT = 4.5;
/** Apple's on fill is the system blue with white, a pair the theme keeps below AA as the platform
 * does (its `contrast` exceptions, "white on Apple systemBlue"); it holds the 3:1 of a control. */
const FLOOR: Record<string, number> = { apple: 3 };

function rgba(hex: string): [number, number, number, number] {
  const h = hex.replace("#", "");
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255;
  return [n(0), n(2), n(4), h.length === 8 ? n(6) : 1];
}

function luminance([r, g, b]: number[]): number {
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a: number[], b: number[]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The face as the eye sees it: a translucent fill laid over the appearance's ground. */
function over(face: string, ground: [number, number, number]): number[] {
  const [r, g, b, a] = rgba(face);
  return [r * a + ground[0] * (1 - a), g * a + ground[1] * (1 - a), b * a + ground[2] * (1 - a)];
}

test("the on-state label contrasts with its face in every theme and appearance", async () => {
  const app = await open("./toggle-on.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    colorScheme: "light",
  });
  const failures: string[] = [];
  for (const mode of ["light", "dark"] as const) {
    await app.setColorScheme(mode);
    const ground: [number, number, number] = mode === "light" ? [1, 1, 1] : [0, 0, 0];
    for (const [i, name] of themes.entries()) {
      await app.press(`text:Theme ${name}`);
      for (const variant of variants) {
        const face = String(app.viewStyle(`id:on-${i}-${variant}`)?.backgroundColor);
        const ink = String(app.spanStyle(`text:on ${i} ${variant}`)?.color);
        const ratio = contrast(rgba(ink).slice(0, 3), over(face, ground));
        const floor = FLOOR[name] ?? TEXT;
        if (ratio < floor)
          failures.push(`${mode} ${name} ${variant}: ${ink} on ${face} is ${ratio.toFixed(2)}`);
        expect(ratio).toBeGreaterThanOrEqual(floor);
      }
    }
  }
  expect(failures).toEqual([]);
});
