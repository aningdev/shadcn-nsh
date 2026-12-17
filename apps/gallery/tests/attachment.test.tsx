import { expect, open, test } from "nsh/test";

test("a file and a picture render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./attachment.fixture.tsx", { platform });
    for (const line of ["Quarterly report", "2.4 MB", "Sunset.jpg", "Uploading…"]) {
      expect(app.texts()).toContain(line);
    }
    expect(app.layout("id:report")).toBeDefined();
  }
});

test("an attachment's trigger opens it, and its action keeps its own press", async () => {
  const app = await open("./attachment.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("id:open-report")?.role).toBe("button");
  expect(app.accessibility("id:open-report")?.name).toBe("Open report");
  await app.press("id:open-report");
  await app.waitUntil(() => app.texts().includes("opened=true removed=false"));
  expect(app.texts()).toContain("opened=true removed=false");
  await app.press("label:Remove report");
  await app.waitUntil(() => app.texts().includes("opened=true removed=true"));
  expect(app.texts()).toContain("opened=true removed=true");
});

test("an uploading attachment keeps its media lit", async () => {
  const app = await open("./attachment.fixture.tsx", { platform: "macos" });
  expect(app.viewStyle("id:uploading-media")?.effectiveOpacity).toBe(1);
});
