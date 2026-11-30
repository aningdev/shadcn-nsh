import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length);

test("Resizable and DockArea handles are as thin as a Separator, in its color", async () => {
  const app = await open("./divider.fixture.tsx");
  const rule = app.layout("id:rule")?.height;
  expect(rule).toBe(3);
  expect(find(app.texts(), "across=")).toBe(String(rule));
  expect(find(app.texts(), "along=")).toBe(String(rule));
  expect(find(app.texts(), "dock=")).toBe(String(rule));
  expect(app.viewStyle("id:across")?.backgroundColor).toBe(
    app.viewStyle("id:rule")?.backgroundColor,
  );
});
