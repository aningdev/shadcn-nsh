import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((t) => t.startsWith(prefix))?.slice(prefix.length);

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

  const assertBase = () => {
    const sw = find(app.texts(), "switch=") ?? "";
    expect(sw.startsWith("36x20|1|16|checked:translate-x-[16px]")).toBe(true);
    // A small switch is the theme's `switch.small.*` slots: a knob one icon step down, its
    // hover and press scaled by the same ratio, its travel the smaller track's.
    expect(find(app.texts(), "small=")).toBe("28x16|12|checked:translate-x-[12px]");
    expect(find(app.texts(), "slider=")).toContain(
      "h-[6px] rounded-full|h-[20px] justify-center px-[7px]",
    );
    expect(find(app.texts(), "slider=")).toContain("|true|rounded-full");
    expect(find(app.texts(), "slider=")?.endsWith("|true|false|false|false")).toBe(true);
    expect(find(app.texts(), "checkbox=")).toBe("1|false|true|true|accent");
    expect(app.layout("label:Track")).toMatchObject({ width: 36, height: 20 });
    expect(app.layout("label:Small track")).toMatchObject({ width: 28, height: 16 });
    expect(find(app.texts(), "progress=")).toBe("6/solid/true");
    expect(find(app.texts(), "tabs=")).toBe("0/1");
    expect(find(app.texts(), "tabs-indicator=")).toBe("2");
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
  // The desktop tier is one step below M3's touch numbers (ADR 0003): 40x24, 2px edge, the knob 16 → 20 → 22.
  expect(find(app.texts(), "switch=")).toBe(
    "40x24|2|16|checked:translate-x-[16px] checked:scale-[1.25] active:scale-[1.375]",
  );
  expect(app.layout("label:Track")).toMatchObject({ width: 40, height: 24 });
  // Material's slider uses a 4-point rail and 20-point band with its 16-point round knob (8px pad),
  // the band `SecondaryContainer` (`slider.face` / `progress.face`, #408) and the knob `primary`
  // (`slider.knob.face`), so the band is the theme's own face, neither the muted track nor a tint.
  expect(find(app.texts(), "slider=")).toContain(
    "h-[4px] rounded-full|h-[20px] justify-center px-[8px]",
  );
  expect(find(app.texts(), "slider=")).toContain("|false|rounded-full");
  // M3's brand tint is its SecondaryContainer too, so the band equals both. Its box takes the
  // theme's own face — `choice.face: "none"`, so no fill — and is drawn by the edge alone.
  expect(find(app.texts(), "slider=")?.endsWith("|true|false|false|true")).toBe(true);
  expect(find(app.texts(), "checkbox=")).toBe("2|true|true|true|primary");
  expect(find(app.texts(), "progress=")).toBe("4/solid/false");
  expect(find(app.texts(), "tabs=")).toBe("0/1");
  expect(find(app.texts(), "tabs-indicator=")).toBe("2");
  expect(find(app.texts(), "grabber=")).toBe("36x5");
  expect(find(app.texts(), "calendar=")).toBe("32");

  // WinUI 3 ("winui")
  await app.press("text:WinUI");
  expect(app.texts()).toContain("theme:winui");
  expect(find(app.texts(), "switch=")).toBe(
    "40x20|1|12|checked:translate-x-[20px] active:scale-x-[1.4167] active:scale-y-[1.1667] active:translate-x-[2.5px] checked:active:scale-x-[1] checked:active:scale-y-[1] checked:active:translate-x-[20px]",
  );
  expect(app.layout("label:Track")).toMatchObject({ width: 40, height: 20 });
  expect(find(app.texts(), "slider=")).toContain(
    "h-[4px] rounded-full|h-[32px] justify-center px-[10px]",
  );
  // The disc stays 20 (22 with its edge); the inner dot (12 / 14 / 10) is the border's hole, not a scaled disc.
  expect(find(app.texts(), "slider=")).toContain("|false|rounded-full");
  expect(find(app.texts(), "slider=")).toContain("hover:border-[3px]");
  expect(find(app.texts(), "slider=")).toContain("active:border-[5px]");
  expect(find(app.texts(), "slider=")).not.toContain("w-[16px]");
  expect(find(app.texts(), "slider=")?.endsWith("|true|false|true|false")).toBe(true);
  expect(find(app.texts(), "checkbox=")).toBe("1|false|true|true|primary");
  expect(find(app.texts(), "progress=")).toBe("3/solid/false");
  expect(find(app.texts(), "tabs=")).toBe("0/1");
  expect(find(app.texts(), "tabs-indicator=")).toBe("2");
  expect(find(app.texts(), "grabber=")).toBe("36x5");
  expect(find(app.texts(), "calendar=")).toBe("32");

  // Revert to the build-time theme ("base")
  await app.press("text:NSH Gallery");
  expect(app.texts()).toContain("theme:build-time");
  assertBase();
});
