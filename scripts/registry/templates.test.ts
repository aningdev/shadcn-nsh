import { describe, expect, test } from "bun:test";

import type { RegistryItem } from "../../packages/cli/src/types";
import {
  dependenciesOf,
  filesFromList,
  itemForSpecifier,
  packagesOf,
  targetOwners,
  type TemplateSpec,
} from "./templates";

const spec: TemplateSpec = {
  name: "app",
  source: "templates/app",
  omit: ["tsconfig.json", ".gitignore"],
  extra: [{ path: "NOTICE", target: "NOTICE" }],
};

const item = (name: string, target: string): Pick<RegistryItem, "name" | "files"> => ({
  name,
  files: [{ path: `src/${name}`, type: "registry:file", target }],
});

describe("template files", () => {
  const committed = [
    "templates/app/App.tsx",
    "templates/app/.gitignore",
    "templates/app/tsconfig.json",
    "templates/app/routes/index.ts",
  ];

  test("drops what nsh init writes, and keeps a file from outside the directory", () => {
    expect(filesFromList(spec, committed)).toEqual([
      { path: "templates/app/App.tsx", type: "registry:file", target: "App.tsx" },
      { path: "templates/app/routes/index.ts", type: "registry:file", target: "routes/index.ts" },
      { path: "NOTICE", type: "registry:file", target: "NOTICE" },
    ]);
  });
});

describe("template packages", () => {
  test("names the npm packages, and leaves the workspace's own", () => {
    const manifest = {
      name: "demo",
      dependencies: { lucide: "^1.92.0", "@shadcn-nsh/ui": "workspace:*" },
    };
    expect(packagesOf(JSON.stringify(manifest))).toEqual(["lucide@^1.92.0"]);
    expect(packagesOf('{ "name": "demo" }')).toEqual([]);
  });
});

describe("template imports", () => {
  const owners = targetOwners([
    item("button", "components/ui/button.tsx"),
    item("theme", "lib/ui/theme.ts"),
    item("theme-apple", "themes/apple.ts"),
    item("theme-native", "themes/native/index.ts"),
    item("card", "components/ui/card.tsx"),
    item("other", "components/ui/button.tsx"),
    item("alpha", "components/ui/shared.tsx"),
    item("beta", "components/ui/shared.tsx"),
  ]);

  test("resolves static, type and dynamic imports, and skips the template's own files", () => {
    const source = [
      'import type { Button } from "@/components/ui/button";',
      'import { colors } from "@/lib/ui/theme";',
      'import apple from "@/themes/apple";',
      'import { nativeTheme } from "@/themes/native";',
      'const card = import("@/components/ui/card");',
      'import { store } from "@/features/inbox/store";',
      'export { Page } from "@/components/layout/page";',
    ].join("\n");
    expect(dependenciesOf([{ file: "App.tsx", source }], owners)).toEqual({
      dependencies: ["button", "card", "theme", "theme-apple", "theme-native"],
      problems: [],
    });
  });

  test("a call for the library's words depends on the item that ships them", () => {
    const words = targetOwners([item("i18n", "locales/ui.yml")]);
    const source = 'import { t } from "nsh/i18n";\nt("ui.editor.find", { locale: "zh" });\n';
    expect(dependenciesOf([{ file: "App.tsx", source }], words).dependencies).toEqual(["i18n"]);
    const own = 'import { t } from "nsh/i18n";\nt("inbox.title");\n';
    expect(dependenciesOf([{ file: "App.tsx", source: own }], words).dependencies).toEqual([]);
  });

  test("reports an import no item ships", () => {
    const source = 'import { Gone } from "@/components/ui/gone";\n';
    expect(dependenciesOf([{ file: "App.tsx", source }], owners).problems).toEqual([
      'App.tsx: imports "@/components/ui/gone", which no registry item ships',
    ]);
  });

  test("prefers the item named by the import, and reports the rest", () => {
    expect(itemForSpecifier("@/components/ui/button", owners)).toEqual({ item: "button" });
    expect(itemForSpecifier("@/components/ui/shared", owners).problem).toBe(
      'imports "@/components/ui/shared", which several items ship: alpha, beta',
    );
  });
});
