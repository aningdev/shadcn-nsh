import { type App, expect, test } from "nsh/test";

import { openGallery } from "./kit";

function box(app: App, id: string) {
  const layout = app.layout(`id:${id}`);
  if (layout == null) throw new Error(`missing layout ${id}`);
  return layout;
}

test("lg is a step above default on every component with a size axis", async () => {
  const app = await openGallery("./size-lg.fixture.tsx", { width: 800, height: 3000 });
  for (const prefix of ["badge", "seg", "sys-seg", "switch", "sys-switch", "tabs"]) {
    const small = box(app, `${prefix}-sm`);
    const normal = box(app, `${prefix}-default`);
    const large = box(app, `${prefix}-lg`);
    expect(large.height).toBeGreaterThan(normal.height);
    expect(normal.height).toBeGreaterThan(small.height);
  }
  // A rating's star and gap grow one step at `lg`.
  expect(box(app, "rating-lg").height).toBeGreaterThan(box(app, "rating-default").height);
  expect(box(app, "rating-default").height).toBeGreaterThan(box(app, "rating-sm").height);
  // The code block's header, content and footer grow with the code role.
  expect(box(app, "code-lg").height).toBeGreaterThan(box(app, "code-default").height);
  expect(box(app, "code-default").height).toBeGreaterThan(box(app, "code-sm").height);
  // An item adds padding and the next title and description roles at `lg`.
  expect(box(app, "item-lg").height).toBeGreaterThan(box(app, "item-default").height);
  // A pager heightens its items at `lg`.
  expect(box(app, "page-lg").height).toBeGreaterThan(box(app, "page-default").height);
});

test("sm and default keep their existing geometry", async () => {
  const app = await openGallery("./size-lg.fixture.tsx", { width: 800, height: 3000 });
  // The two smaller sizes stay where they were: badge 18/20, segmented 24/28, and the switch keeps
  // its sm/default widths and heights.
  expect(box(app, "badge-sm").height).toBe(18);
  expect(box(app, "badge-default").height).toBe(20);
  expect(box(app, "badge-lg").height).toBe(22);
  expect(box(app, "seg-sm").height).toBe(24);
  expect(box(app, "seg-default").height).toBe(28);
  expect(box(app, "switch-default").height).toBeGreaterThan(box(app, "switch-sm").height);
  expect(box(app, "switch-default").width).toBeGreaterThan(box(app, "switch-sm").width);
  expect(box(app, "sys-switch-default").height).toBe(box(app, "switch-default").height);
});
