import { describe, expect, test } from "bun:test";

import { DEFAULT_CONFIG } from "../types";
import { transformContent } from "./transform";

const { aliases } = DEFAULT_CONFIG();
const BUTTON = "components/ui/button.tsx";

describe("transformContent", () => {
  test("rewrites the theme's imports relative to the component", () => {
    for (const spec of ["@shadcn-nsh/theme", "../theme"]) {
      expect(transformContent(`import { colors } from "${spec}";`, BUTTON, aliases)).toBe(
        'import { colors } from "../../lib/ui/theme";',
      );
    }
    expect(
      transformContent("import { colors } from '../../theme';", "lib/ui/icons.tsx", aliases),
    ).toBe("import { colors } from './theme';");
  });

  test("leaves a package, a theme file and an import already right as they are", () => {
    for (const line of [
      'import { View } from "nsh";',
      'import data from "../theme/theme.json";',
      'import { Badge } from "./badge";',
    ]) {
      expect(transformContent(line, BUTTON, aliases)).toBe(line);
    }
  });

  test("rewrites ./lib/* relative to the component", () => {
    expect(
      transformContent('import { createOpenState } from "./lib/state";', BUTTON, aliases),
    ).toBe('import { createOpenState } from "../../lib/ui/state";');
  });

  test("rewrites a theme module's and the preset's imports", () => {
    expect(
      transformContent(
        'import { defineTheme } from "../../schema";\nimport { base } from "../nsh-gallery";',
        "themes/shadcn.ts",
        aliases,
      ),
    ).toBe(
      'import { defineTheme } from "../lib/ui/schema";\nimport { base } from "../lib/ui/base";',
    );
    expect(
      transformContent(
        'export { nshGallery as presetTheme } from "./themes/nsh-gallery";',
        "lib/ui/preset.ts",
        aliases,
      ),
    ).toBe('export { nshGallery as presetTheme } from "./base";');
  });

  test("follows every module the app's aliases move", () => {
    const own = { ui: "./src/ui", lib: "./src/shared/kit", theme: "./src/look" };
    const at = (spec: string, target: string) =>
      /"(.+)"/.exec(transformContent(`import { x } from "${spec}";`, target, own))?.[1];

    expect(at("../theme", BUTTON)).toBe("../look");
    expect(at("./lib/state", BUTTON)).toBe("../shared/kit/state");
    expect(at("./badge", BUTTON)).toBe("./badge");
    // The theme module leaves `lib`, so its own imports and the ones naming it change.
    expect(at("./runtime/colors", "lib/ui/theme.ts")).toBe("./shared/kit/runtime/colors");
    expect(at("./theme", "lib/ui/icons.tsx")).toBe("../../look");
    expect(at("../schema", "lib/ui/runtime/colors.ts")).toBe("../schema");
    // Themes stay at the app's root.
    expect(at("../../themes/shadcn", "lib/ui/preset.ts")).toBe("../../../themes/shadcn");
    expect(at("../../schema", "themes/shadcn.ts")).toBe("../src/shared/kit/schema");
  });
});
