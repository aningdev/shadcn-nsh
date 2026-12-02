import { expect, open, test } from "nsh/test";

test("a status draws its word on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./status.fixture.tsx", { platform });
    for (const line of ["Online", "Idle", "Failed"]) expect(app.texts()).toContain(line);
    expect(app.layout("id:online")).toBeDefined();
  }
});

test("only a status whose tone matters tints its word", async () => {
  const app = await open("./status.fixture.tsx", { platform: "macos" });
  expect(app.spanStyle("text:Online").color).not.toBe(app.spanStyle("text:Idle").color);
  expect(app.spanStyle("text:Failed").color).not.toBe(app.spanStyle("text:Idle").color);
});
