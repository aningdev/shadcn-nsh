import { expect, open, test } from "nsh/test";

/** WinUI's `ControlFillColorDefault` / `Secondary` / `Tertiary` and the two control strokes. */
const WINUI = {
  light: {
    rest: "oklch(1 0 0 / 0.702)",
    painted: "#ffffffb3",
    hover: "oklch(0.98211 0 0 / 0.502)",
    press: "oklch(0.98211 0 0 / 0.302)",
    stroke: "oklch(0 0 0 / 0.059)",
    top: "oklch(0 0 0 / 0.059)",
    bottom: "oklch(0 0 0 / 0.161)",
  },
  dark: {
    rest: "oklch(1 0 0 / 0.059)",
    painted: "#ffffff0f",
    hover: "oklch(1 0 0 / 0.082)",
    press: "oklch(1 0 0 / 0.031)",
    stroke: "oklch(1 0 0 / 0.071)",
    top: "oklch(1 0 0 / 0.094)",
    bottom: "oklch(1 0 0 / 0.071)",
  },
};

for (const scheme of ["light", "dark"] as const) {
  test(`the WinUI standard button rests on the control fill with the elevation edge, ${scheme}`, async () => {
    const app = await open("./winui-button.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
      reducedMotion: true,
    });
    // Room for every dumped line: `texts()` reads what is on screen.
    await app.setViewport(900, 1400);
    const look = (key: string) => {
      const line = app.texts().find((t) => t.startsWith(`${key}=`));
      if (line === undefined) throw new Error(`missing key ${key}`);
      return JSON.parse(line.slice(key.length + 1)) as Record<string, unknown>;
    };

    // The base theme: an outline button is bare, with one edge color all round.
    expect(look("outlineRest").backgroundColor).toBe("transparent");
    expect(look("outlineRest").borderTopColor).toBeUndefined();
    expect(look("outlineRest").boxShadow).toBe("none");

    await app.press("text:WinUI");
    const want = WINUI[scheme];
    // One border color all round (NSH draws no corner arc where sides differ); the bevel is a
    // 1-point inset line along the side whose stroke differs: the bottom in light, the top in dark.
    const line =
      scheme === "light"
        ? { x: 0, y: -1, color: want.bottom, inset: true }
        : { x: 0, y: 1, color: want.top, inset: true };
    const edge = { borderColor: want.stroke, boxShadow: [line] };
    const flat = { borderColor: want.stroke, boxShadow: "none" };
    for (const variant of ["secondary", "outline"]) {
      expect(app.viewStyle(`id:${variant}`)?.backgroundColor).toBe(want.painted);
      expect(app.layout(`id:${variant}`)?.height).toBe(32);
      const rest = look(`${variant}Rest`);
      expect(rest).toMatchObject({ backgroundColor: want.rest, borderRadius: 4, ...edge });
      for (const state of ["Rest", "Hover", "Press"]) {
        const style = look(`${variant}${state}`);
        expect(style.borderTopColor).toBeUndefined();
        expect(style.borderBottomColor).toBeUndefined();
      }
      expect(look(`${variant}Hover`)).toMatchObject({ backgroundColor: want.hover, ...edge });
      expect(look(`${variant}Press`)).toMatchObject({ backgroundColor: want.press, ...flat });
    }
  });
}
