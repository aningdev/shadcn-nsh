/**
 * Builds the agent skill's references from the docs content and writes everything under
 * `skills/shadcn-nsh/references/`.
 *
 *   bun run docs:skill
 *
 * Every component page, documentation page, theme page, and index is written as self-contained
 * Markdown with local links. `--check` fails when a checked-in file is missing, stale, extra, or
 * when a relative link in the skill points at a missing file; `bun run check:skill` runs it in the
 * `check` gate.
 */
import fs from "node:fs";
import path, { posix } from "node:path";
import { fileURLToPath } from "node:url";

import { formatFiles } from "../../../scripts/format";
import { materialMatrix } from "../../../scripts/theme/materials-matrix";
import { CORE_PALETTES, PRESET_PALETTES } from "../../showcase/lib/palettes";
import type { ComponentDoc } from "../src/lib/components";
import { components } from "../src/lib/components.generated";
import { KIND_LABELS, KINDS } from "../src/lib/kinds";
import { THEME_META, themeBinding } from "../src/lib/theme-meta";
import { type ThemePage, themePages } from "../src/lib/themes";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repo = path.resolve(docs, "../..");
const contentRoot = path.join(docs, "content/docs");
const skillDir = path.join(repo, "skills/shadcn-nsh");
const refsDir = path.join(skillDir, "references");
const site = "https://shadcn-nsh.aning.dev";
const themeDocUrl = "https://github.com/aningdev/shadcn-nsh/blob/main/docs/theme.md";

/** Keeps generated lines single-line and readable. */
function line(value: string): string {
  return value.replaceAll(/\r?\n/g, " ").trim();
}

function escapeCell(value: string): string {
  return line(value).replaceAll("|", "\\|");
}

function codeCell(value: string): string {
  return `\`${escapeCell(value)}\``;
}

type Frontmatter = {
  data: Record<string, string | string[]>;
  body: string;
};

function unquote(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      return JSON.parse(trimmed) as string;
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1);
  return trimmed;
}

function parseFrontmatter(source: string): Frontmatter {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };
  const data: Record<string, string | string[]> = {};
  for (const entry of match[1]!.split(/\r?\n/)) {
    const field = entry.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!field) continue;
    const [, key, rawValue = ""] = field;
    if (key === "related") {
      const list = rawValue.trim().match(/^\[(.*)\]$/)?.[1] ?? "";
      data.related = list
        .split(",")
        .map((item) => unquote(item))
        .filter(Boolean);
    } else {
      data[key!] = unquote(rawValue);
    }
  }
  return { data, body: source.slice(match[0].length) };
}

function stringField(data: Record<string, string | string[]>, key: string): string {
  const value = data[key];
  return typeof value === "string" ? value : "";
}

function listField(data: Record<string, string | string[]>, key: string): string[] {
  const value = data[key];
  return Array.isArray(value) ? value : [];
}

/** Removes the leading MDX import block from a page body. */
function stripMdxImports(body: string): string {
  const lines = body.split(/\r?\n/);
  let index = 0;
  while (index < lines.length) {
    const current = lines[index]!.trim();
    if (current === "") {
      index += 1;
      continue;
    }
    if (!current.startsWith("import ")) break;
    while (index < lines.length && !lines[index]!.trim().endsWith(";")) index += 1;
    index += 1;
  }
  return lines.slice(index).join("\n");
}

function isFenceMarker(lineValue: string): string | null {
  return lineValue.match(/^\s*(`{3,}|~{3,})/)?.[1] ?? null;
}

/** True when a line is a whole-line JSX tag once inline code is removed. */
function jsxTag(lineValue: string): { name: string; line: string } | null {
  const plain = lineValue.replaceAll(/`[^`]*`/g, "").trim();
  const match = plain.match(/^<([A-Z][A-Za-z0-9]*)\b[^>]*\/>$/);
  return match ? { name: match[1]!, line: lineValue } : null;
}

/** True when a line outside code fences has a JSX-looking tag once inline code is removed. */
function hasRawJsx(markdown: string): boolean {
  let fence: string | null = null;
  for (const current of markdown.split(/\r?\n/)) {
    const marker = isFenceMarker(current);
    if (fence) {
      if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    if (/^\s*<[A-Z][A-Za-z0-9]*\b/.test(current.replaceAll(/`[^`]*`/g, ""))) return true;
  }
  return false;
}

function sharedValue(theme: ThemePage, name: string): string | undefined {
  return theme.tokens.find((group) => group.id === "shared")?.rows.find((row) => row.name === name)
    ?.light;
}

function renderThemeIntro(theme: ThemePage): string {
  const meta = THEME_META[theme.palette.id];
  const parts: string[] = [];
  if (theme.overview !== null) parts.push(theme.overview);
  parts.push(
    `Style inspiration rather than a 1:1 native clone. This theme distills the colors, radii, surfaces, and motion of ${meta.reference.name}${meta.platforms.length > 0 ? ` (${meta.platforms.join(", ")})` : ""}. [${meta.reference.name} ↗](${meta.reference.href})`,
  );
  parts.push(
    `A theme is one TypeScript module — \`index.ts\` for its spec, the tokens, metrics, elevation, surfaces, feedback, motion and controls \`defineTheme()\` compiles — and two files that same build exports from it: \`theme.json\` for NSH's variables and \`DESIGN.md\` for the language in words. Which tokens there are, and what each surface draws, is [the Theme v7 spec on GitHub](${themeDocUrl}); this page reads the specs themselves.`,
  );
  parts.push(
    "A token is a colour, length or font family under a name, a surface is a layer a component draws itself in, and an alias is a token written as another (`line` is `var(--border)`): the tables below show an alias as the token it points at, with the light and dark values for every token.",
  );
  const self =
    theme.name === theme.palette.label ? "" : `The theme calls itself **${theme.name}**. `;
  parts.push(
    `${self}The switch calls it **${theme.palette.label}**; the registry item is \`${theme.item}\`. [Show it in the preview](/docs/themes#demo-themes).`,
  );
  if (theme.palette.id === "nsh-gallery") {
    parts.push(
      "The build-time theme is the `theme` item that `init` writes without a flag; this item is the same data, for an app built on another theme to switch back to.",
    );
  }
  return parts.join("\n\n");
}

function renderThemeInstall(theme: ThemePage): string {
  const id = theme.palette.id;
  const binding = themeBinding(id);
  const nshm = `import ${binding} from "shadcn-nsh/themes/${id}";
import { selectTheme } from "shadcn-nsh/theme";

selectTheme(${binding});`;
  return [
    `**TSX nshm.** The module is the theme. \`selectTheme\` switches to it while the app runs. \`selectTheme(null)\` returns to the theme the app was built with.`,
    `\`\`\`tsx\n${nshm}\n\`\`\``,
    `**CLI.** \`init --theme ${id}\` builds the app on this theme. \`add ${theme.item}\` installs \`themes/${id}.ts\` and \`themes/${id}/\` beside the build-time theme and leaves that one as it is.`,
    `\`\`\`sh\nnpx shadcn-nsh@latest init --theme ${id}\n\`\`\``,
    `\`\`\`sh\nnpx shadcn-nsh@latest add ${theme.item}\n\`\`\``,
    `On an app that already has a theme, \`init --theme ${id} --overwrite\` replaces the build-time theme. \`add ${theme.item}\` does not.`,
  ].join("\n\n");
}

function renderThemeTokenLead(): string {
  return "Every token the theme sets, in `theme.json`'s order, for light and dark. A `var(--x)` or a `color-mix()` is the theme's own reference and is left as written; an alias is shown as `→ token`.";
}

function renderThemeTokens(theme: ThemePage, group: string): string {
  const tokens = theme.tokens.find((entry) => entry.id === group);
  if (!tokens) throw new Error(`theme "${theme.palette.id}" has no "${group}" tokens`);
  const rows = tokens.rows.map((row) => {
    const light = row.aliasOf ? codeCell(`→ ${row.aliasOf}`) : codeCell(row.light);
    const dark = row.aliasOf ? codeCell(`→ ${row.aliasOf}`) : codeCell(row.dark);
    return `| ${codeCell(row.name)} | ${light} | ${dark} |`;
  });
  return [
    tokens.note,
    ["| Token | Light | Dark |", "| --- | --- | --- |", ...rows].join("\n"),
  ].join("\n\n");
}

function renderThemeSurfaces(theme: ThemePage): string {
  const rows = theme.surfaces.map((surface) => {
    const tokens =
      surface.tokens.length === 0 ? "—" : surface.tokens.map((token) => codeCell(token)).join(", ");
    return `| ${codeCell(surface.role)} | ${escapeCell(surface.draws)} | ${escapeCell(surface.reads)} | ${tokens} |`;
  });
  return [
    "The surfaces this theme draws, in the schema's order: the tokens are the ones its values name.",
    ["| Surface | What it draws | Read by | Tokens |", "| --- | --- | --- | --- |", ...rows].join(
      "\n",
    ),
  ].join("\n\n");
}

function renderMaterialMatrix(): string {
  const matrix = materialMatrix();
  const head = ["Role", ...matrix.themes.map((theme) => theme.label)];
  const rows = matrix.surfaces.map((surface) => [
    codeCell(surface.name),
    ...surface.cells.map(escapeCell),
  ]);
  return [head, ["---", ...matrix.themes.map(() => "---")], ...rows]
    .map((row) => `| ${row.join(" | ")} |`)
    .join("\n");
}

type ThemeTier = "core" | "preset";

function tierPages(tier: ThemeTier): ThemePage[] {
  const palettes = tier === "core" ? CORE_PALETTES : PRESET_PALETTES;
  return themePages().filter((theme) => palettes.some(({ id }) => id === theme.palette.id));
}

function renderThemeIndex(tier: ThemeTier): string {
  const rows = tierPages(tier).map((theme) => {
    const meta = THEME_META[theme.palette.id];
    const radiusMd = sharedValue(theme, "radius-md") ?? sharedValue(theme, "radius");
    const radiusLg = sharedValue(theme, "radius-lg") ?? radiusMd;
    const glass = theme.surfaces
      .filter((surface) => surface.translucent)
      .map((surface) => surface.role);
    const details = [
      meta.material,
      meta.platforms.length > 0 ? `nativeTheme() · ${meta.platforms.join(" · ")}` : null,
      glass.length > 0 ? `Translucent ${glass.join(", ")}` : "Opaque surfaces",
      radiusMd ? `radius-md ${radiusMd}` : null,
      radiusLg ? `radius-lg ${radiusLg}` : null,
    ].filter((detail): detail is string => detail !== null);
    return `- **[${meta.title}](/docs/themes/${theme.palette.id})** — ${theme.palette.description} ${details.join(" · ")}. [${meta.reference.name} ↗](${meta.reference.href})`;
  });
  return rows.join("\n");
}

function replaceKnownJsx(body: string, sourcePath: string): string {
  const themeId = sourcePath.match(/^themes\/(.+)\.mdx$/)?.[1];
  const theme = themeId ? themePages().find((entry) => entry.palette.id === themeId) : undefined;
  if (themeId && !theme) throw new Error(`no theme page data for "${themeId}"`);

  const lines = body.split(/\r?\n/);
  const output: string[] = [];
  let fence: string | null = null;
  for (const current of lines) {
    const marker = isFenceMarker(current);
    if (fence) {
      output.push(current);
      if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = null;
      continue;
    }
    if (marker) {
      fence = marker;
      output.push(current);
      continue;
    }
    const tag = jsxTag(current);
    if (!tag) {
      output.push(current);
      continue;
    }
    switch (tag.name) {
      case "PlayerPanel":
        output.push("");
        break;
      case "ThemeIndex": {
        const tier = current.match(/tier="(core|preset)"/)?.[1];
        if (tier !== "core" && tier !== "preset") {
          throw new Error(`${sourcePath}: <ThemeIndex> without a tier`);
        }
        output.push(renderThemeIndex(tier));
        break;
      }
      case "ThemeMaterialMatrix":
        output.push(renderMaterialMatrix());
        break;
      case "ThemeIntro":
        if (!theme) throw new Error(`${sourcePath}: <ThemeIntro> outside a theme page`);
        output.push(renderThemeIntro(theme));
        break;
      case "ThemeInstall":
        if (!theme) throw new Error(`${sourcePath}: <ThemeInstall> outside a theme page`);
        output.push(renderThemeInstall(theme));
        break;
      case "ThemeTokenLead":
        output.push(renderThemeTokenLead());
        break;
      case "ThemeTokens": {
        if (!theme) throw new Error(`${sourcePath}: <ThemeTokens> outside a theme page`);
        const group = current.match(/group="([^"]+)"/)?.[1];
        if (!group) throw new Error(`${sourcePath}: <ThemeTokens> without a group`);
        output.push(renderThemeTokens(theme, group));
        break;
      }
      case "ThemeSurfaces":
        if (!theme) throw new Error(`${sourcePath}: <ThemeSurfaces> outside a theme page`);
        output.push(renderThemeSurfaces(theme));
        break;
      default:
        throw new Error(`${sourcePath}: no Markdown renderer for <${tag.name}>`);
    }
  }
  return output.join("\n");
}

/** Removes the API table markers the site's MDX renderer uses. */
function stripApiMarkers(body: string): string {
  return body
    .split(/\r?\n/)
    .filter((current) => !/^\s*<!--\s*(?:\/api|api:[^>]+?)\s*-->\s*$/.test(current))
    .join("\n");
}

function compactBlankLines(body: string): string {
  return body
    .replaceAll(/[ \t]+$/gm, "")
    .replaceAll(/\n{3,}/g, "\n\n")
    .trim();
}

/** The site URL a docs source file answers at. */
function siteUrlOf(sourcePath: string): string {
  const base = sourcePath.replace(/\.(md|mdx)$/, "");
  if (base.startsWith("components/")) return `/${base}`;
  if (base === "themes") return "/docs/themes";
  return `/docs/${base}`;
}

/** The output path under `references/` for a docs source file. */
function outputPathOf(sourcePath: string): string {
  const base = sourcePath.replace(/\.(md|mdx)$/, "");
  if (base === "themes") return "themes.md";
  return `${base}.md`;
}

/** The output path under `references/` for a canonical site path, or null when it has no page. */
function targetOutputPath(sitePath: string): string | null {
  const clean = sitePath.replace(/\/+$/, "").replace(/\.(md|mdx)$/, "");
  if (clean.startsWith("/components/")) {
    const slug = clean.slice("/components/".length);
    return slug ? `components/${slug}.md` : "components.md";
  }
  if (clean === "/components") return "components.md";
  if (clean === "/docs/themes" || clean === "/docs/themes/") return "themes.md";
  if (clean.startsWith("/docs/themes/")) {
    return `themes/${clean.slice("/docs/themes/".length)}.md`;
  }
  if (clean === "/docs") return "getting-started.md";
  if (clean.startsWith("/docs/")) return `${clean.slice("/docs/".length)}.md`;
  return null;
}

function rewriteTarget(target: string, sourcePath: string, outputPath: string): string {
  const trimmed = target.trim();
  if (trimmed === "" || trimmed.startsWith("#")) return target;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return target;
    }
    if (parsed.origin !== site) return target;
    const output = targetOutputPath(parsed.pathname);
    if (!output) return target;
    const relative = posix.relative(posix.dirname(outputPath), output);
    return `${relative}${parsed.hash}`;
  }

  const hashIndex = trimmed.indexOf("#");
  const pathPart = (hashIndex === -1 ? trimmed : trimmed.slice(0, hashIndex)).split("?")[0]!;
  const hash = hashIndex === -1 ? "" : trimmed.slice(hashIndex);
  let sitePath: string;
  if (pathPart.startsWith("/")) {
    sitePath = pathPart;
  } else {
    const base = posix.dirname(siteUrlOf(sourcePath));
    sitePath = posix.normalize(posix.join(base, pathPart));
  }
  const output = targetOutputPath(sitePath);
  if (!output) {
    return pathPart.startsWith("/") ? `${site}${pathPart}${hash}` : target;
  }
  const relative = posix.relative(posix.dirname(outputPath), output);
  return `${relative}${hash}`;
}

/**
 * Rewrites links in a docs page to local Markdown files. Code fences and inline code are untouched.
 * `sourcePath` is relative to `apps/website/content/docs`.
 */
export function rewriteLinks(markdown: string, sourcePath: string): string {
  const outputPath = outputPathOf(sourcePath);
  const lines = markdown.split(/\r?\n/);
  let fence: string | null = null;
  return lines
    .map((current) => {
      const marker = isFenceMarker(current);
      if (fence) {
        if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = null;
        return current;
      }
      if (marker) {
        fence = marker;
        return current;
      }
      return current.replaceAll(
        /(`[^`]*`)|\[([^\]]*)\]\(([^)\s]+)([^)]*)\)/g,
        (whole, code: string | undefined, text: string, target: string, suffix: string) => {
          if (code !== undefined) return code;
          if (target.startsWith("#")) return whole;
          return `[${text}](${rewriteTarget(target, sourcePath, outputPath)}${suffix})`;
        },
      );
    })
    .join("\n");
}

function generatedHeader(sourcePath: string): string {
  return `<!-- Generated by \`bun run docs:skill\` from \`apps/website/content/docs/${sourcePath}\`; do not edit. -->`;
}

function renderTitle(title: string, description: string): string[] {
  const parts = [`# ${title}`];
  if (description) parts.push(`> ${description}`);
  return parts;
}

/** The generated component index, grouped by kind in the site's order. */
export function renderSkillComponents(list: readonly ComponentDoc[]): string {
  const groups = KINDS.map((kind) => {
    const entries = list.filter((entry) => entry.kind === kind);
    if (entries.length === 0) return null;
    const rows = entries.map((entry) => {
      const description = line(entry.description) || "—";
      return `- **${line(entry.title)}** (\`${entry.slug}\`) — ${description} · \`bunx shadcn-nsh@latest add ${entry.slug}\` · [${entry.slug}.md](components/${entry.slug}.md)`;
    });
    return [`## ${KIND_LABELS[kind]}`, "", ...rows].join("\n");
  }).filter((group): group is string => group !== null);

  return [
    "<!-- Generated by `bun run docs:skill` from `apps/website/src/lib/components.generated.ts`. -->",
    "<!-- Do not edit by hand: run `bun run docs:skill`. Checked by `bun run check:skill`. -->",
    "",
    "# Component reference",
    "",
    "Every shadcn-nsh component, grouped by kind. Use the component id with `add`; each link is the component's Markdown page.",
    "",
    groups.join("\n\n"),
    "",
  ].join("\n");
}

/** Adds the TSX-module install when a page's own installation section omits it. */
function ensureTsxInstall(markdown: string, entry: ComponentDoc): string {
  if (entry.kind === "system" || markdown.includes("nsh add github:aningdev/shadcn-nsh")) {
    return markdown;
  }
  const usageImport = markdown.match(
    /```tsx\n(import\s*\{[\s\S]*?\}\s*from\s*)"@\/components\/ui\/[^"]+";\n```/,
  );
  const usageIndex = markdown.search(/\n## Usage(?:\n|$)/);
  if (!usageImport || usageIndex === -1) return markdown;
  const importCode = `${usageImport[1]}"shadcn-nsh/${entry.slug}";`;
  const install = [
    "As a TSX module, added once per app — nothing is copied into it:",
    "```sh\nnsh add github:aningdev/shadcn-nsh\n```",
    `\`\`\`tsx\n${importCode}\n\`\`\``,
  ].join("\n\n");
  return `${markdown.slice(0, usageIndex)}\n\n${install}${markdown.slice(usageIndex)}`;
}

export function renderSkillComponentPage(
  entry: ComponentDoc,
  source: string,
  all: readonly ComponentDoc[] = [entry],
): string {
  const { data, body } = parseFrontmatter(source);
  const title = stringField(data, "title") || entry.title;
  const description = stringField(data, "description") || entry.description;
  const related = listField(data, "related");
  const bySlug = new Map(all.map((item) => [item.slug, item]));
  const relatedLinks =
    related.length === 0
      ? "—"
      : related.map((slug) => `[${line(bySlug.get(slug)?.title ?? slug)}](${slug}.md)`).join(", ");
  const header = [
    generatedHeader(`components/${entry.slug}.md`),
    "",
    ...renderTitle(title, description),
    "",
    `- **Kind:** ${KIND_LABELS[entry.kind]} (\`${entry.kind}\`)`,
    `- **Registry item:** \`${entry.slug}\``,
    `- **Related:** ${relatedLinks}`,
  ].join("\n");

  let cleaned = stripMdxImports(body);
  cleaned = replaceKnownJsx(cleaned, `components/${entry.slug}.md`);
  cleaned = stripApiMarkers(cleaned);
  cleaned = rewriteLinks(cleaned, `components/${entry.slug}.md`);
  cleaned = compactBlankLines(cleaned);
  cleaned = ensureTsxInstall(cleaned, entry);
  if (hasRawJsx(cleaned)) {
    throw new Error(`components/${entry.slug}.md still contains raw JSX`);
  }
  return `${header}\n\n${cleaned}\n`;
}

export function renderSkillDocPage(sourcePath: string, source: string): string {
  const { data, body } = parseFrontmatter(source);
  const title = stringField(data, "title") || outputPathOf(sourcePath).replace(/\.md$/, "");
  const description = stringField(data, "description");
  let cleaned = stripMdxImports(body);
  cleaned = replaceKnownJsx(cleaned, sourcePath);
  cleaned = stripApiMarkers(cleaned);
  cleaned = rewriteLinks(cleaned, sourcePath);
  cleaned = compactBlankLines(cleaned);
  if (hasRawJsx(cleaned)) {
    throw new Error(`${sourcePath} still contains raw JSX`);
  }
  return [
    generatedHeader(sourcePath),
    "",
    ...renderTitle(title, description),
    "",
    cleaned,
    "",
  ].join("\n");
}

function renderReferencesIndex(
  topicPages: readonly { path: string; title: string; description: string }[],
): string {
  const themeLinks = (tier: ThemeTier) =>
    tierPages(tier).map((theme) => {
      const meta = THEME_META[theme.palette.id];
      return `- [${meta.title}](themes/${theme.palette.id}.md) — ${line(theme.palette.description)}`;
    });
  const guides = topicPages
    .filter((page) => page.path !== "themes.md")
    .map((page) => `- [${page.title}](${page.path}) — ${line(page.description)}`);
  const themesOverview = topicPages.find((page) => page.path === "themes.md");
  return [
    "<!-- Generated by `bun run docs:skill`; do not edit. -->",
    "",
    "# shadcn-nsh references",
    "",
    "Local Markdown references for the shadcn-nsh skill. Start with [components.md](components.md) for the component index.",
    "",
    "## Guides and specifications",
    "",
    ...guides,
    "",
    "## Themes",
    "",
    ...(themesOverview
      ? [`- [Themes overview](${themesOverview.path}) — ${line(themesOverview.description)}`]
      : []),
    ...themeLinks("core"),
    "",
    "### Style presets",
    "",
    ...themeLinks("preset"),
    "",
    "## Components",
    "",
    "- [Component index](components.md) — every component grouped by kind, with install commands and page links.",
    "",
  ].join("\n");
}

/** Every generated file under `skills/shadcn-nsh/references/`, keyed by POSIX relative path. */
export async function buildSkillReferences(): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  const topicPages: { path: string; title: string; description: string }[] = [];
  files.set("components.md", renderSkillComponents(components));

  for (const entry of components) {
    const sourcePath = `components/${entry.slug}.md`;
    const source = fs.readFileSync(path.join(contentRoot, sourcePath), "utf8");
    files.set(`components/${entry.slug}.md`, renderSkillComponentPage(entry, source, components));
  }

  const topEntries = fs
    .readdirSync(contentRoot)
    .filter((name) => /\.(md|mdx)$/.test(name))
    .toSorted();
  for (const name of topEntries) {
    const source = fs.readFileSync(path.join(contentRoot, name), "utf8");
    const { data } = parseFrontmatter(source);
    const output = outputPathOf(name);
    files.set(output, renderSkillDocPage(name, source));
    topicPages.push({
      path: output,
      title: stringField(data, "title") || output.replace(/\.md$/, ""),
      description: stringField(data, "description"),
    });
  }

  for (const theme of themePages()) {
    const id = theme.palette.id;
    const sourcePath = `themes/${id}.mdx`;
    const source = fs.readFileSync(path.join(contentRoot, sourcePath), "utf8");
    files.set(`themes/${id}.md`, renderSkillDocPage(sourcePath, source));
  }

  files.set("README.md", renderReferencesIndex(topicPages));

  return formatFiles(files);
}

/** True when the checked-in reference matches the generated one. */
export function isCurrent(expected: string, actual: string): boolean {
  return expected === actual;
}

export type GeneratedDiff = {
  missing: string[];
  stale: string[];
  extra: string[];
};

/** Missing, stale, and extra generated files between the expected and checked-in maps. */
export function compareGeneratedFiles(
  expected: ReadonlyMap<string, string>,
  actual: ReadonlyMap<string, string>,
): GeneratedDiff {
  const missing: string[] = [];
  const stale: string[] = [];
  const extra: string[] = [];
  for (const [file, content] of expected) {
    const checkedIn = actual.get(file);
    if (checkedIn === undefined) missing.push(file);
    else if (!isCurrent(content, checkedIn)) stale.push(file);
  }
  for (const file of actual.keys()) {
    if (!expected.has(file)) extra.push(file);
  }
  return { missing: missing.toSorted(), stale: stale.toSorted(), extra: extra.toSorted() };
}

function readGeneratedFiles(root: string): Map<string, string> {
  const files = new Map<string, string>();
  if (!fs.existsSync(root)) return files;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) {
        files.set(
          path.relative(root, full).split(path.sep).join("/"),
          fs.readFileSync(full, "utf8"),
        );
      }
    }
  };
  walk(root);
  return files;
}

function readSkillMarkdown(root: string): Map<string, string> {
  const files = new Map<string, string>();
  if (!fs.existsSync(root)) return files;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && /\.mdx?$/.test(entry.name)) {
        files.set(
          path.relative(root, full).split(path.sep).join("/"),
          fs.readFileSync(full, "utf8"),
        );
      }
    }
  };
  walk(root);
  return files;
}

/** Relative Markdown links in the skill that point at a missing file. */
export function checkSkillLinks(files: ReadonlyMap<string, string>): string[] {
  const problems: string[] = [];
  for (const [file, source] of files) {
    const lines = source.split(/\r?\n/);
    const inFence: boolean[] = [];
    let fence: string | null = null;
    for (const current of lines) {
      const marker = isFenceMarker(current);
      if (fence) {
        inFence.push(true);
        if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = null;
      } else if (marker) {
        fence = marker;
        inFence.push(true);
      } else {
        inFence.push(false);
      }
    }
    for (const [index, current] of lines.entries()) {
      if (inFence[index]) continue;
      const plain = current.replaceAll(/`[^`\n]*`/g, "");
      for (const match of plain.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+[^)]*)?\)/g)) {
        const target = match[1]!.trim().replaceAll(/^<|>$/g, "");
        if (!target || target.startsWith("#")) continue;
        if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) continue;
        if (target.startsWith("/")) {
          problems.push(`${file}:${index + 1}: ${target} is not a relative link`);
          continue;
        }
        const rawPath = target.split("#", 2)[0]!.split("?", 2)[0]!;
        if (!rawPath) continue;
        let decoded = rawPath;
        try {
          decoded = decodeURIComponent(rawPath);
        } catch {
          // Keep the written path when it is not valid URL encoding.
        }
        const resolved = posix.normalize(posix.join(posix.dirname(file), decoded));
        if (resolved.startsWith("../") || !files.has(resolved.replace(/\/$/, ""))) {
          problems.push(`${file}:${index + 1}: ${target} has no file`);
        }
      }
    }
  }
  return problems;
}

if (import.meta.main) {
  const expected = await buildSkillReferences();
  if (process.argv.includes("--check")) {
    const actual = readGeneratedFiles(refsDir);
    const diff = compareGeneratedFiles(expected, actual);
    const links = checkSkillLinks(readSkillMarkdown(skillDir));
    const problems: string[] = [];
    for (const file of diff.missing) problems.push(`references/${file} is missing`);
    for (const file of diff.stale) problems.push(`references/${file} is out of date`);
    for (const file of diff.extra)
      problems.push(`references/${file} is not generated by docs:skill`);
    problems.push(...links.map((problem) => `skills/shadcn-nsh/${problem}`));
    if (problems.length > 0) {
      for (const problem of problems) console.error(problem);
      console.error("Run `bun run docs:skill` to regenerate the skill references.");
      process.exit(1);
    }
    console.log(
      `skills/shadcn-nsh/references is current (${expected.size} files, ${components.length} components).`,
    );
  } else {
    fs.rmSync(refsDir, { recursive: true, force: true });
    for (const [file, content] of expected) {
      const target = path.join(refsDir, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content);
    }
    console.log(
      `Wrote skills/shadcn-nsh/references (${expected.size} files, ${components.length} components).`,
    );
  }
}
