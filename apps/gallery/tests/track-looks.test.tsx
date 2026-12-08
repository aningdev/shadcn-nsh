import { expect, open, test } from "nsh/test";

// The fill each theme's tracks draw, read off the drawn views: a tab list, a toggle group and a
// toolbar, in light and dark. The theme contract is being restructured into shared roles; what a
// component draws must not move with it. "none" is a track that draws no fill. A change here is a
// change of look: update the table only for one meant.
const EXPECTED: Record<string, Record<string, string>> = {
  "nsh-gallery light": {
    tabs: "#f1f2f5ff",
    group: "#f1f2f5ff",
    toolbar: "#f1f2f5ff",
  },
  "shadcn light": {
    tabs: "#f5f5f5ff",
    group: "none",
    toolbar: "none",
  },
  "solid-glass light": {
    tabs: "#f2f4f7ff",
    group: "#f2f4f7ff",
    toolbar: "#f2f4f7ff",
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
    tabs: "#1a1d23ff",
    group: "#1a1d23ff",
    toolbar: "#1a1d23ff",
  },
  "shadcn dark": {
    tabs: "#262626ff",
    group: "none",
    toolbar: "none",
  },
  "solid-glass dark": {
    tabs: "#272727ff",
    group: "#272727ff",
    toolbar: "#272727ff",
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
  const app = await open("./track-looks.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    colorScheme: "light",
  });
  const actual: Record<string, Record<string, string>> = {};
  for (const mode of ["light", "dark"] as const) {
    await app.setColorScheme(mode);
    for (const name of ["nsh-gallery", "shadcn", "solid-glass", "apple", "material", "winui"]) {
      await app.press(`text:Theme ${name}`);
      const row: Record<string, string> = {};
      for (const id of ["tabs", "group", "toolbar"])
        row[id] = String(app.viewStyle(`id:${id}`)?.backgroundColor ?? "none");
      actual[`${name} ${mode}`] = row;
    }
  }
  expect(actual).toEqual(EXPECTED);
  // The controls with no fill on their outer view still draw: a smoke check that each is on screen.
  for (const id of ["switch-off", "switch-on", "slider", "progress", "checkbox", "radio-item"])
    expect(app.shows(`id:${id}`)).toBe(true);
});
