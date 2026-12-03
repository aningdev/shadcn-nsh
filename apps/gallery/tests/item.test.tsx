import { expect, open, test } from "nsh/test";

test("a row's title is its label, not a heading, and the group is a list", async () => {
  const app = await open("./item.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("role:header[New comment]")).toBeNull();
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});

test("an app makes a row's title a heading when the row is a section", async () => {
  const app = await open("./item.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("role:header[Joined the team]")?.level).toBe(3);
  expect(app.accessibility("role:header[Cover art]")).toBeNull();
});

test("a list of rows reads the same on a touch screen", async () => {
  const app = await open("./item.fixture.tsx", { platform: "ios" });
  expect(app.accessibility("role:header[New comment]")).toBeNull();
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});

test("the web keeps the group a list", async () => {
  const app = await open("./item.fixture.tsx", { platform: "web" });
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});
