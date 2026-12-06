import { defineConfig } from "vite-plus";

// vp fmt already respects .gitignore + .prettierignore and skips node_modules.
// oxlint discovery also skips .gitignore matches. Only list paths that are
// tracked (or otherwise walked) but should stay out of fmt/lint.
const ignoreVendored = [".agents/**", ".claude/skills/**"];
// TanStack Router writes this file on every build in its own style and asks to
// be left out of formatters; formatting it would dirty the tree after a build.
// The compiled runtime files, per-appearance DTCG files, and per-theme DESIGN.md docs
// are theme:build output in their own style (check:theme owns them). The values page is
// scripts/theme/semantics.ts output (check:theme owns it): one cell per field,
// wrapping it would undo the table.
const ignoreFmt = [
  ...ignoreVendored,
  "apps/website/src/routeTree.gen.ts",
  "packages/theme/*.tokens.json",
  "packages/theme/themes/*/*.tokens.json",
  "packages/theme/DESIGN.md",
  "packages/theme/themes/*/DESIGN.md",
  "docs/theme-values.md",
];
// Docs types authority is `check:docs` (the site's own tsconfig + tsc), which
// knows Vite's `import.meta.env` and the Fumadocs MDX collections.
const ignoreLint = [
  ...ignoreVendored,
  // The docs site's own TSX is type checked by `check:docs`, whose tsconfig knows Vite's
  // `import.meta.env` and the Fumadocs MDX collections. The demos are NSH views, not React: an
  // NSH body runs once and the keyed iterator is `<Each>`, so `react/jsx-key`,
  // `react/immutability` and the refs rules report patterns NSH expresses on purpose.
  // `check:ui` and `check:pages` own their rules. The site's scripts are ordinary TS and are linted.
  "apps/website/src/**",
  "apps/website/content/**",
  "apps/website/public/**",
  "apps/website/.output/**",
  "apps/website/demos/**",
];

export default defineConfig({
  resolve: { tsconfigPaths: true },
  fmt: {
    sortPackageJson: true,
    sortScripts: true,
    sortImports: true,
    sortTailwindcss: true,
    ignorePatterns: ignoreFmt,
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {},
    // NSH's JSX runtime provides exactly two globals, `<If>` and `<Each>`; they
    // are never imported. Listing them keeps `react(jsx-no-undef)` on for every
    // other name. See https://nsh.dev/llms.txt.
    globals: { If: "readonly", Each: "readonly" },
    options: { typeAware: true, typeCheck: true },
    plugins: ["eslint", "typescript", "react", "import", "promise", "node", "vitest"],
    ignorePatterns: ignoreLint,
    // A few looks keep a pattern the rule would reject. Each entry names the file, so a change
    // is made in that look, not by turning the rule off everywhere (`docs/ARCHITECTURE.md`).
    overrides: [
      // progress.tsx's sweep: `sweep.keyframes(…)` returns the animation's promise, dropped on purpose.
      {
        files: ["packages/ui/progress.tsx"],
        rules: { "typescript/no-floating-promises": "off" },
      },
      // showcase App.tsx, animations.tsx and gestures.tsx: a `let` in the body is reassigned from
      // callbacks (a ref, a layout or a scroll handler). An NSH body runs once, so no later render
      // can disagree.
      {
        files: [
          "apps/showcase/App.tsx",
          "apps/showcase/demos/animations.tsx",
          "apps/showcase/demos/gestures.tsx",
        ],
        rules: { "react/immutability": "off" },
      },
      // emoji-picker.tsx: tabs mapped without keys; a ref callback assigns a `let` declared in the body.
      {
        files: ["packages/ui/emoji-picker.tsx"],
        rules: { "react/immutability": "off", "react/jsx-key": "off" },
      },
      // color-picker.tsx: menus and swatches mapped without keys; a `let` timer is reassigned in `onPress`.
      {
        files: ["packages/ui/color-picker.tsx"],
        rules: { "react/immutability": "off", "react/jsx-key": "off" },
      },
    ],
  },

  staged: {
    "*": "vp check --fix",
  },
});
