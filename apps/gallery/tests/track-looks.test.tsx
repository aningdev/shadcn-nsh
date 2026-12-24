import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

// The fill each theme's tracks draw, read off the drawn views: a tab list, a toggle group and a
// toolbar, in light and dark. The theme contract is being restructured into shared roles; what a
// component draws must not move with it. "none" is a track that draws no fill. A change here is a
// change of look: update the table only for one meant.
const EXPECTED: Record<string, Record<string, string>> = {
  "nsh-gallery light": {
    tabs: "#e8eaecff",
    group: "#f1f2f5ff",
    toolbar: "#f1f2f5ff",
  },
  "shadcn light": {
    tabs: "#f5f5f5ff",
    group: "none",
    toolbar: "none",
  },
  "heroui light": {
    tabs: "#18181b0b",
    group: "none",
    toolbar: "none",
  },
  "apple light": {
    tabs: "#7676801f",
    group: "#f2f2f7ff",
    toolbar: "#f2f2f7ff",
  },
  "material light": {
    tabs: "none",
    group: "#f1f2f5ff",
    toolbar: "#f1f2f5ff",
  },
  "winui light": {
    tabs: "#edededff",
    group: "#edededff",
    toolbar: "#edededff",
  },
  "nsh-gallery dark": {
    tabs: "#33353bff",
    group: "#1a1d23ff",
    toolbar: "#1a1d23ff",
  },
  "shadcn dark": {
    tabs: "#262626ff",
    group: "none",
    toolbar: "none",
  },
  "heroui dark": {
    tabs: "#fcfcfc17",
    group: "none",
    toolbar: "none",
  },
  "apple dark": {
    tabs: "#7676803d",
    group: "#2c2c30ff",
    toolbar: "#2c2c30ff",
  },
  "material dark": {
    tabs: "none",
    group: "#1a1d23ff",
    toolbar: "#1a1d23ff",
  },
  "winui dark": {
    tabs: "#1d1d1dff",
    group: "#1d1d1dff",
    toolbar: "#1d1d1dff",
  },
};

test("each theme's tracks keep their fill", async () => {
  const app = await openGallery("./track-looks.fixture.tsx", {
    colorScheme: "light",
  });
  const actual: Record<string, Record<string, string>> = {};
  for (const mode of ["light", "dark"] as const) {
    await app.setColorScheme(mode);
    for (const name of ["nsh-gallery", "shadcn", "heroui", "apple", "material", "winui"]) {
      await app.press(`text:Theme ${name}`);
      const row: Record<string, string> = {};
      for (const id of ["tabs", "group", "toolbar"])
        row[id] = app.viewStyle(`id:${id}`)?.backgroundColor ?? "none";
      actual[`${name} ${mode}`] = row;
    }
  }
  expect(actual).toEqual(EXPECTED);
  // The controls with no fill on their outer view still draw: a smoke check that each is on screen.
  for (const id of ["switch-off", "switch-on", "slider", "progress", "checkbox", "radio-item"])
    expect(app.shows(`id:${id}`)).toBe(true);
});
