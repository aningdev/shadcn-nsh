import { expect, open, test } from "nsh/test";

test("a Toggle starts from defaultPressed when it is not controlled", async () => {
  const app = await open("./toggle-default.fixture.tsx");
  expect(app.accessibility("id:on")?.pressed).toBe("true");
  expect(app.accessibility("id:off")?.pressed).toBe("false");
  await app.press("id:on");
  await app.waitUntil(() => app.texts().includes("changes=on:false"));
  expect(app.accessibility("id:on")?.pressed).toBe("false");
  await app.press("id:on");
  await app.waitUntil(() => app.texts().includes("changes=on:false|on:true"));
  expect(app.accessibility("id:on")?.pressed).toBe("true");
  await app.press("id:off");
  await app.waitUntil(() => app.texts().includes("changes=on:false|on:true|off:true"));
  expect(app.accessibility("id:off")?.pressed).toBe("true");
});

test("pressed wins over defaultPressed", async () => {
  const app = await open("./toggle-default.fixture.tsx");
  expect(app.accessibility("id:pressed-wins")?.pressed).toBe("true");
});

test("toggle label follows a string/element switch", async () => {
  const app = await open("./toggle-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String toggle")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element toggle"));
  expect(app.shows("text:String toggle")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String toggle"));
  expect(app.shows("text:Element toggle")).toBe(false);
});
