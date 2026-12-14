import { expect, open, test } from "nsh/test";

// The gallery has no `nsh-system-controls` (installing it would make every gallery run build Rust,
// on CI too), so an app that would draw the system's switch draws the library `Switch` here. The
// contract is the same either way — `checked` in, `onCheckedChange(checked, details)` out — and that
// is what these check on the platforms that have no system switch at all.
test("a switch reports checked through onCheckedChange where the library draws it", async () => {
  for (const platform of ["macos", "windows", "linux"] as const) {
    const app = await open("./system-switch.fixture.tsx", { platform });
    expect(app.accessibility("id:system-switch")).toBeDefined();

    await app.press("id:system-switch");
    await app.waitUntil(() => app.texts().includes("wifi:false"));
    expect(app.texts()).toContain("wifi:false");

    await app.press("id:system-switch");
    await app.waitUntil(() => app.texts().includes("wifi:true"));
    expect(app.texts()).toContain("wifi:true");
  }
});

test("a disabled switch takes no press", async () => {
  const app = await open("./system-switch.fixture.tsx", { platform: "macos" });
  await expect(app.press("id:system-switch-disabled")).rejects.toThrow();
  expect(app.texts()).toContain("wifi:true bluetooth:false");
});

test("a switch alone is the whole control", async () => {
  const app = await open("./system-switch.fixture.tsx", { platform: "macos" });
  const alone = app.layout("id:system-switch-alone");
  expect(alone).not.toBeNull();
  expect(alone!.width).toBeGreaterThan(0);
  expect(alone!.height).toBeGreaterThan(0);
});

test("a switch with no checked starts on from defaultChecked", async () => {
  const app = await open("./system-switch.fixture.tsx", { platform: "macos" });
  await app.press("id:system-switch-default");
  await app.waitUntil(() => app.texts().includes("location:false"));
  expect(app.texts()).toContain("location:false");
});
