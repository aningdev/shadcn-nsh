import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** The switches in the accessibility tree, by name. */
const switches = (app: App) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "switch");

// The row of a labelled switch is one switch for screen readers whether the track is the system's
// (iOS, Apple) or drawn (macOS): a press anywhere on it asks for the next value once.
for (const platform of ["ios", "macos"] as const) {
  test(`a labelled switch is one row that flips once per press (${platform})`, async () => {
    const app = await open("./switch-system.fixture.tsx", { platform });
    await app.wait(100);

    expect(switches(app).map((node) => [node.name, node.checked, node.disabled])).toEqual([
      ["Wi-Fi", "false", false],
      ["Locked", "true", true],
    ]);

    await app.press("role:switch[Wi-Fi]");
    expect(app.texts()).toContain("wifi:true|calls:1");
    await app.press("role:switch[Wi-Fi]");
    expect(app.texts()).toContain("wifi:false|calls:2");
  });
}
