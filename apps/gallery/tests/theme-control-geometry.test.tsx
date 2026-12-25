import { expect, open, test } from "nsh/test";

import { find } from "./kit";

/**
 * The theme's slots (read by the per-component looks: `checkbox`, `switch`, `slider`, `radio`,
 * `progress`, `spinner`, `calendar`) update reactively on `selectTheme`. Tabs draw one form, the
 * same under every theme.
 */
test("control dimensions and component looks follow the active theme", async () => {
  const app = await open("./theme-control-geometry.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
  });

  // The choice box the radio paints: its size and the empty well's face are the theme's `choice`
  // slots, and the checked dot is the one the shared `dot` ring leaves inside `choice.size`,
  // so a change of theme shows in the drawn ring, not only in the recipe.
  const assertChoice = () => {
    const [box, , dot] = (find(app.texts(), "choice=") ?? "").split("|");
    expect(app.layout("id:choice-box")).toMatchObject({ width: Number(box), height: Number(box) });
    expect(app.viewStyle("id:choice-box")?.backgroundColor).toBe(
      app.viewStyle("id:choice-face")?.backgroundColor,
    );
    expect(app.layout("id:choice-on-dot")).toMatchObject({
      width: Number(dot),
      height: Number(dot),
    });
  };

  // The underlined strip is drawn rather than stated: a tab the theme's tab height, and the rule
  // under it a hairline of the theme's `line`.
  const assertLine = () => {
    const [height, hairline] = (find(app.texts(), "line=") ?? "").split("|").map(Number);
    expect(app.layout("id:tabs-line-tab")?.height).toBe(height);
    expect(app.layout("id:tabs-line-rule")?.height).toBe(hairline);
    expect(app.viewStyle("id:tabs-line-rule")?.backgroundColor).toBe(
      app.viewStyle("id:tabs-line-ink")?.backgroundColor,
    );
  };

  const assertBase = () => {
    const sw = find(app.texts(), "switch=") ?? "";
    // A capsule track and a round thumb.
    expect(find(app.texts(), "corner=")).toBe("999/999");
    // The gallery's thumb grows 16 → 18 under a press.
    expect(sw).toBe("36x20|1|16|checked:translate-x-[16px] active:scale-[1.125]");
    // A small switch is the theme's `switch.small.*` slots: a thumb one icon step down, its
    // hover and press scaled by the same ratio, its travel the smaller track's.
    expect(find(app.texts(), "small=")).toBe(
      "28x16|12|checked:translate-x-[12px] active:scale-[1.125]",
    );
    // The theme's recipe, and the parts it sizes: the band is the slider's height and the thumb the
    // thumb's, so a theme's slots reach the drawn control.
    expect(find(app.texts(), "slider=")).toBe("6|20|14x14|true|true|false|false|false|none");
    expect(app.layout("id:slider")?.height).toBe(20);
    expect(app.layout("label:Slider")).toMatchObject({ width: 14, height: 14 });
    assertChoice();
    expect(app.layout("label:Track")).toMatchObject({ width: 36, height: 20 });
    expect(app.layout("label:Small track")).toMatchObject({ width: 28, height: 16 });
    expect(find(app.texts(), "progress=")).toBe("6/true");
    expect(app.layout("id:progress")?.height).toBe(6);
    assertLine();
    expect(find(app.texts(), "grabber=")).toBe("36x5");
    expect(find(app.texts(), "calendar=")).toBe("28");
  };

  // Default pointer geometry ("base")
  assertBase();
  expect(find(app.texts(), "edge=")).toBe(
    "1|0 0 0 1px red|0 0 0 1px red, 0 1px 2px black|none|inset 0 0 0 1px red",
  );

  // Material Design 3 ("material")
  await app.press("text:Material");
  expect(app.texts()).toContain("theme:material");
  // The desktop tier is one step below M3's touch numbers (ADR 0003): 40x24, 2px edge, the thumb 16 → 20 → 22.
  expect(find(app.texts(), "switch=")).toBe(
    "40x24|2|16|checked:translate-x-[16px] checked:scale-[1.25] active:scale-[1.375]",
  );
  expect(app.layout("label:Track")).toMatchObject({ width: 40, height: 24 });
  // Material's slider uses a 4-point rail and a 20-point band with its 16-point round thumb, the band
  // `SecondaryContainer` (`track.face`, #408) and the thumb `primary` (`slider.thumb.face`),
  // so the rail is the theme's own face, neither the muted track nor a tint.
  expect(find(app.texts(), "slider=")).toBe("4|20|16x16|false|true|false|false|true|none");
  expect(app.layout("id:slider")?.height).toBe(20);
  expect(app.layout("label:Slider")).toMatchObject({ width: 16, height: 16 });
  assertChoice();
  expect(find(app.texts(), "progress=")).toBe("4/false");
  expect(app.layout("id:progress")?.height).toBe(4);
  assertLine();
  expect(find(app.texts(), "grabber=")).toBe("36x5");
  expect(find(app.texts(), "calendar=")).toBe("32");

  // WinUI 3 ("winui")
  await app.press("text:WinUI");
  expect(app.texts()).toContain("theme:winui");
  // WinUI's thumb: 12 at rest, 14 under the pointer (over the label too: the switch is the group),
  // 17 × 14 pressed.
  expect(find(app.texts(), "switch=")).toBe(
    "40x20|1|12|checked:translate-x-[20px] group-hover:scale-[1.1667] active:scale-x-[1.4167] active:scale-y-[1.1667]",
  );
  expect(app.layout("label:Track")).toMatchObject({ width: 40, height: 20 });
  // The disc stays 20 (22 with its edge); the inner dot (12 / 14 / 10) is the hole its border
  // leaves, which no layout reports — the recipe's three sizes are what the border widths are cut
  // from. WinUI's rail takes no shade and no edge, so it hangs off nothing.
  expect(find(app.texts(), "slider=")).toBe("4|32|20x20|false|true|false|true|false|12/14/10");
  expect(app.layout("id:slider")?.height).toBe(32);
  expect(app.layout("label:Slider")).toMatchObject({ width: 20, height: 20 });
  assertChoice();
  expect(find(app.texts(), "progress=")).toBe("3/false");
  expect(app.layout("id:progress")?.height).toBe(3);
  assertLine();
  expect(find(app.texts(), "grabber=")).toBe("36x5");
  expect(find(app.texts(), "calendar=")).toBe("32");

  // RetroUI's switch is square: the theme states the track's and the thumb's corner.
  await app.press("text:RetroUI");
  expect(find(app.texts(), "corner=")).toBe("0/0");
  expect(app.layout("label:Track")).toMatchObject({ width: 44, height: 24 });

  // Revert to the build-time theme ("base")
  await app.press("text:NSH Gallery");
  expect(app.texts()).toContain("theme:build-time");
  assertBase();
});
