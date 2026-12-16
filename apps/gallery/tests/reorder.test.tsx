import { expect, open, test } from "nsh/test";

test("Alt+Down and Alt+Up move an ItemGroup row and keep the focus on it", async () => {
  const app = await open("./reorder.fixture.tsx", { platform: "linux" });
  await app.keyboard.press("tab");
  await app.keyboard.press("alt+down");
  expect(app.texts()).toContain("groupOrder=beta,alpha,gamma");
  expect(app.texts()).toContain("groupEvents=0>1");
  // The row kept the focus: the next press moves the same row again.
  await app.keyboard.press("alt+down");
  expect(app.texts()).toContain("groupOrder=beta,gamma,alpha");
  expect(app.texts()).toContain("groupEvents=1>2");
  await app.keyboard.press("alt+up");
  expect(app.texts()).toContain("groupOrder=beta,alpha,gamma");
  expect(app.texts()).toContain("groupEvents=2>1");
});

test("Alt+Down and Alt+Up move a Listbox row", async () => {
  const app = await open("./reorder.fixture.tsx", { platform: "linux" });
  await app.press("id:box-row-nearby");
  await app.keyboard.press("alt+down");
  expect(app.texts()).toContain("boxOrder=recent,nearby,far");
  expect(app.texts()).toContain("boxEvents=0>1");
  expect(app.texts()).toContain("picked=nearby");
  await app.keyboard.press("alt+down");
  expect(app.texts()).toContain("boxOrder=recent,far,nearby");
  expect(app.texts()).toContain("boxEvents=1>2");
  await app.keyboard.press("alt+up");
  expect(app.texts()).toContain("boxOrder=recent,nearby,far");
  expect(app.texts()).toContain("boxEvents=2>1");
});

test("dragging the first row after the third reports { from: 0, to: 2 }", async () => {
  const app = await open("./reorder.fixture.tsx", { platform: "linux" });
  await app.drag("id:group-row-alpha", "id:group-row-gamma");
  expect(app.texts()).toContain("groupOrder=beta,gamma,alpha");
  expect(app.texts()).toContain("groupEvents=0>2");
});

test("dragging a row back onto itself reports nothing", async () => {
  const app = await open("./reorder.fixture.tsx", { platform: "linux" });
  await app.drag("id:group-row-alpha", "id:group-row-alpha");
  expect(app.texts()).toContain("groupOrder=alpha,beta,gamma");
  expect(app.texts()).toContain("groupEvents=none");
});
