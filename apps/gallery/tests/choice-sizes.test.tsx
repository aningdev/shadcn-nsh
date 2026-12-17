import { expect, open, test } from "nsh/test";

const sizes = ["sm", "default", "lg"] as const;

for (const platform of ["macos", "ios"] as const) {
  const base =
    platform === "macos" ? { box: 16, dot: 6, check: 12 } : { box: 20, dot: 6, check: 16 };

  test(`checkbox and radio steps stay even and keep the default geometry (${platform})`, async () => {
    const app = await open("./choice-sizes.fixture.tsx", {
      platform,
      colorScheme: "light",
      width: 320,
      height: 240,
    });

    for (const [index, size] of sizes.entries()) {
      const step = index - 1;
      const box = base.box + 4 * step;
      const dot = base.dot + 2 * step;
      const ring = app.layout(`id:radio-${size}-ring`);
      expect(ring).toMatchObject({ width: box, height: box });
      expect(app.layout(`id:radio-${size}-ring-dot`)).toMatchObject({ width: dot, height: dot });
      // The checkbox root is the box itself when it has no label beside it.
      expect(app.layout(`id:box-${size}`)).toMatchObject({ width: box, height: box });
    }
  });
}
