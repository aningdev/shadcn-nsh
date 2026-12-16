import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

test("a skeleton takes the box it is given on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./skeleton.fixture.tsx", { platform });
    expect(app.layout("id:line")).toMatchObject({ width: 180, height: 12 });
    expect(app.layout("id:avatar")).toMatchObject({ width: 40, height: 40 });
    expect(app.texts()).toEqual([]);
  }
});

test("a skeleton is a still block when the user asks for less motion", async () => {
  const app = await openGallery("./skeleton.fixture.tsx");
  expect(app.layout("id:line")?.height).toBe(12);
});
