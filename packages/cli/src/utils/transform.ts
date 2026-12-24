import path from "node:path";

import type { NshUiConfig } from "../types";
import { placed, relativeImport } from "./paths";

/** Imports as the sources write them, and the module of the registry's layout each one names. */
const SOURCE_MODULES: Record<string, string> = {
  "@shadcn-nsh/theme": "lib/ui/theme",
  "../../theme": "lib/ui/theme",
  "../theme": "lib/ui/theme",
  "../../schema": "lib/ui/schema",
  "../../materials": "lib/ui/materials",
  "../nsh-gallery": "lib/ui/base",
  "./themes/nsh-gallery": "lib/ui/base",
};

/**
 * A registry file's imports, rewritten for the app it lands in.
 *
 * The sources import across this repository (`../theme`, `./lib/state`); an app has those modules at
 * other paths, and the app's `aliases` can move them again, or move the file itself. So each import
 * is first resolved to a module of the registry's layout, then written relative to where the file
 * and that module are in the app. An import neither step moves stays as it is.
 *
 * `target` is where the file lands with the default aliases.
 */
export function transformContent(
  content: string,
  target: string,
  aliases: NshUiConfig["aliases"],
): string {
  const file = placed(target, aliases);
  return content.replaceAll(
    /\b(from\s+|import\s+|import\()(["'])([^"'\n]+)\2/g,
    (match, keyword: string, quote: string, spec: string) => {
      const lib = /^\.\/lib\/([\w-]+)$/.exec(spec);
      const source = SOURCE_MODULES[spec] ?? (lib ? `lib/ui/${lib[1]}` : undefined);
      if (source === undefined && !spec.startsWith(".")) return match;
      const module = source ?? path.posix.join(path.posix.dirname(target), spec);
      const at = placed(module, aliases);
      if (source === undefined && at === module && file === target) return match;
      return `${keyword}${quote}${relativeImport(file, at)}${quote}`;
    },
  );
}
