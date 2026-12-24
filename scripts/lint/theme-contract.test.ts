import { expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { ALL_THEMES } from "../../packages/theme/themes";

const THEMES_DIR = join(import.meta.dir, "../../packages/theme/themes");

test("every theme directory is listed in ALL_THEMES", () => {
  const ids = readdirSync(THEMES_DIR, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && existsSync(join(THEMES_DIR, entry.name, "theme.json")),
    )
    .map((entry) => entry.name)
    .toSorted();
  expect(ALL_THEMES.map((theme) => theme.id).toSorted()).toEqual(ids);
});
