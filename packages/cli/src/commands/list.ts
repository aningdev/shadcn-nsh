import { Command } from "commander";

import { readApp } from "../utils/app";
import { isItemInstalled } from "../utils/plan";
import { fetchIndex } from "../utils/registry";

export type ListOptions = {
  cwd: string;
  registry?: string;
  /** Print the catalog as JSON (name, type, description, installed). */
  json?: boolean;
  /** Only this kind: `ui`, `lib`, `theme` or `template`. */
  type?: string;
};

/** `--type` names, and the registry type each one shows. */
const LIST_TYPES = {
  ui: "registry:ui",
  lib: "registry:lib",
  theme: "registry:theme",
  template: "registry:template",
} as const;

type ListType = keyof typeof LIST_TYPES;

const isListType = (value: string): value is ListType => value in LIST_TYPES;

/**
 * The groups the text list prints, in order. `registry:lib` is internal and stays out unless
 * `--type lib` asks for it. `registry:file` (the interface text) is not a component, a theme or a
 * template, and it is not internal, so it keeps a group of its own.
 */
const GROUPS: { heading: string; type: string }[] = [
  { heading: "Components", type: "registry:ui" },
  { heading: "Themes", type: "registry:theme" },
  { heading: "Templates", type: "registry:template" },
  { heading: "Files", type: "registry:file" },
  { heading: "Libraries", type: "registry:lib" },
];

type Row = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  installed: boolean;
};

function visibleRows(rows: Row[], type: ListType | undefined, json: boolean): Row[] {
  if (type) return rows.filter((row) => row.type === LIST_TYPES[type]);
  if (json) return rows;
  return rows.filter((row) => row.type !== "registry:lib");
}

/**
 * Every item the registry lists, marked when the app has it (any of its files is there).
 * Reads the catalog (`index.json`); it does not fetch the items themselves.
 */
export async function runList(opts: ListOptions): Promise<number> {
  const { ws, config } = await readApp(opts.cwd, opts.registry);
  const index = await fetchIndex(config, opts.registry);
  if (opts.type !== undefined && !isListType(opts.type)) {
    const options = Object.keys(LIST_TYPES).join(", ");
    throw new Error(`Unknown type "${opts.type}". Choose one of: ${options}.`);
  }
  const type = opts.type !== undefined && isListType(opts.type) ? opts.type : undefined;

  const rows = index.items.map((item) => ({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    installed: isItemInstalled(ws.uiRoot, config, item),
  }));
  const shown = visibleRows(rows, type, opts.json === true);

  if (opts.json) {
    console.log(
      JSON.stringify({ name: index.name, homepage: index.homepage, items: shown }, null, 2),
    );
    return 0;
  }

  if (shown.length === 0) {
    console.log("0 items, 0 installed");
    return 0;
  }

  let first = true;
  for (const group of GROUPS) {
    if (type && LIST_TYPES[type] !== group.type) continue;
    const members = shown.filter((row) => row.type === group.type);
    if (members.length === 0) continue;
    if (!first) console.log();
    first = false;
    console.log(group.heading);
    const nameWidth = Math.max(...members.map((row) => row.name.length));
    for (const row of members) {
      const mark = row.installed ? "✓" : " ";
      const line = `${mark} ${row.name.padEnd(nameWidth)}  ${row.description ?? ""}`;
      console.log(line.trimEnd());
    }
  }
  const installed = shown.filter((row) => row.installed).length;
  console.log(`\n${shown.length} items, ${installed} installed`);
  return 0;
}

export const list = new Command()
  .name("list")
  .description("List the registry's items, marking the ones the app has")
  .option("-c, --cwd <cwd>", "app or monorepo directory", process.cwd())
  .option("--registry <url>", "registry URL template containing {name}")
  .option("--json", "print the catalog as JSON", false)
  .option("--type <type>", "only one kind: ui, lib, theme or template")
  .action(async (opts: ListOptions) => {
    process.exitCode = await runList(opts);
  });
