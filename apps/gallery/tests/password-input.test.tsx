import { expect, type LayoutTreeNode, open, test } from "nsh/test";

// What is masked is nsh/base's drawing, which a headless engine does not see: these prove the
// state behind it — the eye's label and pressed state, the text kept, and the app's own decision.

test("a PasswordInput starts hiding its text, and its eye shows it and hides it again", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./password-input.fixture.tsx", { platform });

    expect(app.accessibility("id:toggle")?.pressed).toBe("false");
    expect(app.accessibility("id:toggle")?.name).toBe("Show password");

    await app.press("id:toggle");
    expect(app.accessibility("id:toggle")?.pressed).toBe("true");
    expect(app.accessibility("id:toggle")?.name).toBe("Hide password");

    await app.press("id:toggle");
    expect(app.accessibility("id:toggle")?.pressed).toBe("false");
    expect(app.accessibility("id:toggle")?.name).toBe("Show password");
  }
});

test("the text stays what was typed while the text is shown and hidden", async () => {
  const app = await open("./password-input.fixture.tsx", { platform: "macos" });

  await app.type("id:field", "hunter2");
  await app.waitFor("text:typed=hunter2");
  expect(app.value("id:field")).toBe("hunter2");

  await app.press("id:toggle");
  expect(app.value("id:field")).toBe("hunter2");
  expect(app.accessibility("id:toggle")?.name).toBe("Hide password");
});

test("a visible PasswordInput is the app's, and reports its press with the reason", async () => {
  const app = await open("./password-input.fixture.tsx", { platform: "macos" });

  expect(app.accessibility("id:controlled-toggle")?.pressed).toBe("false");

  await app.press("id:controlled-toggle");
  await app.waitFor("text:events=visible=true:togglePress:pointer");
  expect(app.accessibility("id:controlled-toggle")?.pressed).toBe("true");
  expect(app.accessibility("id:controlled-toggle")?.name).toBe("Hide password");

  // The app shows it from outside the field, and the eye follows.
  await app.press("id:controlled-toggle");
  await app.press("id:show");
  expect(app.accessibility("id:controlled-toggle")?.pressed).toBe("true");
});

test("a PasswordInput not ready takes no press on its eye", async () => {
  const app = await open("./password-input.fixture.tsx", { platform: "macos" });

  expect(app.accessibility("id:not-ready")?.disabled).toBe(true);
  expect(app.accessibility("id:not-ready-toggle")?.disabled).toBe(true);
  await expect(app.press("id:not-ready-toggle")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
});

test("each toggle icon can be replaced independently", async () => {
  const app = await open("./password-input.fixture.tsx", { platform: "macos" });
  // Image sources use an image, while the default eyes draw on a canvas.
  function imageToggles() {
    const ids: string[] = [];
    function visit(node: LayoutTreeNode, id = "") {
      const owner = node.testID ?? id;
      if (node.type === "image" && owner.startsWith("custom-")) ids.push(owner);
      for (const child of node.children) visit(child, owner);
    }
    for (const root of app.layoutTree()) visit(root);
    return ids;
  }
  expect(imageToggles()).toEqual(["custom-show"]);
  await app.press("id:custom-show");
  expect(imageToggles()).toEqual([]);
  await app.press("id:custom-hide");
  expect(imageToggles()).toEqual(["custom-hide"]);
});

test("custom elements switch inside the same square toggle", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./password-input.fixture.tsx", { platform });
    const toggle = "id:element-toggle";
    expect(app.layout(toggle)?.width).toBe(app.layout("id:toggle")?.width);
    expect(app.shows("id:show-eye")).toBe(true);
    if (platform === "macos") {
      expect(app.viewStyle("id:show-eye")?.opacity).toBe(0.5);
      await app.hover(toggle);
      expect(app.viewStyle("id:show-eye")?.opacity).toBe(1);
    }
    await app.press(toggle);
    expect(app.shows("id:show-eye")).toBe(false);
    expect(app.shows("id:hide-eye")).toBe(true);
    expect(app.accessibility(toggle)?.name).toBe("Hide password");
    await app.press(toggle);
    expect(app.shows("id:show-eye")).toBe(true);
    expect(app.shows("id:hide-eye")).toBe(false);
  }
});

test("a toggle can switch between a Lucide source and an element", async () => {
  const app = await open("./password-input.fixture.tsx");
  const toggle = "id:mixed-toggle";
  const width = app.layout(toggle)?.width;
  expect(app.shows("id:mixed-eye")).toBe(false);
  await app.press(toggle);
  expect(app.shows("id:mixed-eye")).toBe(true);
  expect(app.layout(toggle)?.width).toBe(width);
  await app.press(toggle);
  expect(app.shows("id:mixed-eye")).toBe(false);
});
