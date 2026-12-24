import { expect, test } from "nsh/test";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import { openGallery } from "./kit";

// The title bar and split header draw the chrome surface's `borderBottom`; the sidebar draws its
// `border`. Apple keeps a faint sidebar edge and no header line, WinUI and Material draw neither,
// shadcn, HeroUI and NSH Gallery keep both.
const headerThemes = [
  { name: "apple", line: false },
  { name: "winui", line: false },
  { name: "material", line: false },
  { name: "shadcn", line: true },
  { name: "heroui", line: true },
  { name: "nsh-gallery", line: true },
] as const;

const sidebarThemes = [
  { name: "apple", edge: true },
  { name: "winui", edge: false },
  { name: "material", edge: false },
  { name: "shadcn", edge: true },
  { name: "heroui", edge: true },
  { name: "nsh-gallery", edge: true },
] as const;

async function selectTheme(
  app: Awaited<ReturnType<typeof openGallery>>,
  name: string,
): Promise<void> {
  await app.press(`text:Theme ${name}`);
  await app.waitUntil(() => app.shows(`text:theme:${name}`));
}

const bottomWidth = (style: ReturnType<Awaited<ReturnType<typeof openGallery>>["viewStyle"]>) =>
  style?.borderWidths?.[2] ?? 0;

const endWidth = (style: ReturnType<Awaited<ReturnType<typeof openGallery>>["viewStyle"]>) =>
  style?.borderWidths?.[1] ?? 0;

test("Chrome separators: apple and winui/material headers drop the bottom line while shadcn keeps it", async () => {
  for (const platform of ["macos", "windows"] as const) {
    const app = await openGallery("./chrome-separators.fixture.tsx", { platform });
    await app.waitFor("text:Sidebar body");
    for (const theme of headerThemes) {
      await selectTheme(app, theme.name);
      for (const part of ["id:title-bar", "id:split-header"]) {
        const style = app.viewStyle(part);
        expect(`${theme.name} ${platform} ${part}: ${bottomWidth(style) > 0}`).toBe(
          `${theme.name} ${platform} ${part}: ${theme.line}`,
        );
        if (theme.line) {
          expect(style?.borderColors?.[2]).toBeTruthy();
        }
      }
    }
  }
});

test("Chrome separators: apple keeps a faint sidebar edge and winui/material draw none", async () => {
  for (const platform of ["macos", "windows"] as const) {
    const app = await openGallery("./chrome-separators.fixture.tsx", { platform });
    await app.waitFor("text:Sidebar body");
    for (const theme of sidebarThemes) {
      await selectTheme(app, theme.name);
      const style = app.viewStyle("id:sidebar");
      expect(`${theme.name} ${platform} sidebar: ${endWidth(style) > 0}`).toBe(
        `${theme.name} ${platform} sidebar: ${theme.edge}`,
      );
      if (theme.name === "apple") {
        const color = style?.borderColors?.[1];
        expect(color).toBeTruthy();
        const alpha = parseCssColorToRgba(color ?? "")[3];
        expect(alpha).toBeGreaterThan(0);
        expect(alpha).toBeLessThan(0.2);
      }
    }
  }
});
