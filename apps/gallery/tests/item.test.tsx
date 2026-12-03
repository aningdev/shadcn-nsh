import { expect, open, test } from "nsh/test";

test("a row's title is a heading under its list", async () => {
  const app = await open("./item.fixture.tsx", { platform: "macos" });
  const heading = app.accessibility("role:header[New comment]");
  expect(heading?.role).toBe("header");
  // A row sits under the card or page its group is in: level 3.
  expect(heading?.level).toBe(3);
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});

test("an app sets a row title's role and level, and the list stays a list", async () => {
  const app = await open("./item.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("role:header[Joined the team]")?.level).toBe(4);
  expect(app.accessibility("role:header[Cover art]")).toBeNull();
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});

test("a list of rows reads the same on a touch screen", async () => {
  const app = await open("./item.fixture.tsx", { platform: "ios" });
  expect(app.accessibility("role:header[New comment]")?.level).toBe(3);
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});

test("the web draws the list as a ul of li, and the titles as headings", async () => {
  const app = await open("./item.fixture.tsx", { platform: "web" });
  expect(app.accessibility("role:header[New comment]")?.level).toBe(3);
  expect(app.accessibility("id:inbox")?.role).toBe("list");
});
