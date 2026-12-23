import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a Combobox stays inside a column narrower than its own width", async () => {
  const app = await openGallery("./combobox-column.fixture.tsx", { width: 900, height: 400 });
  const column = app.layout("id:column")!;
  const field = app.layout("id:field")!;
  expect(field.width).toBe(column.width);
});
