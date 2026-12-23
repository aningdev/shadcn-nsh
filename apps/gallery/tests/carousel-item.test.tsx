import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("what a CarouselItem holds fills the item's width", async () => {
  const app = await openGallery("./carousel-item.fixture.tsx", { width: 400, height: 200 });
  expect(app.layout("id:item")!.width).toBe(240);
  expect(app.layout("id:card")!.width).toBe(240);
});
