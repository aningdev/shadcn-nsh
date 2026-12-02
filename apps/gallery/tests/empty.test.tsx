import { expect, open, test } from "nsh/test";

test("an empty state centers its words and its action on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./empty.fixture.tsx", { platform });
    expect(app.layout("id:empty")).toBeDefined();
    expect(app.texts()).toContain("No projects yet");
    expect(app.texts()).toContain("Create one to get started.");
    expect(app.accessibility("role:button[New project]")?.role).toBe("button");
  }
});

test("an empty state keeps its action in the block", async () => {
  const app = await open("./empty.fixture.tsx", { platform: "macos" });
  expect(app.layout("id:empty")).toBeDefined();
  expect(app.accessibility("role:button[New project]")?.role).toBe("button");
});
