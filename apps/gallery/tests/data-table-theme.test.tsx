import { expect, open, test } from "nsh/test";

import { fill } from "./kit";

test("a DataTable on screen takes the card's fill of each appearance and theme", async () => {
  const app = await open("./data-table-theme.fixture.tsx", { width: 480, height: 600 });
  await app.setColorScheme("light");
  const light = fill(app, "id:table");
  expect(light).toBe(fill(app, "id:card"));

  await app.setColorScheme("dark");
  const dark = fill(app, "id:table");
  expect(dark).toBe(fill(app, "id:card"));
  expect(dark).not.toBe(light);

  await app.press("text:Apple");
  expect(fill(app, "id:table")).toBe(fill(app, "id:card"));
  expect(fill(app, "id:table")).not.toBe(dark);
});
