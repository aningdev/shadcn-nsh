/**
 * Merge the showcase's release overlay (`apps/showcase/release.json`) over its development
 * `nsh.json`, stamping the version from the git tag and the build number from CI.
 *
 *   bun scripts/showcase/release-config.ts --tag v0.25.0 --build 123 [--out nsh.json]
 *
 * Without `--out`, prints the merged JSON. The icon map and trimmed capabilities live in
 * `release.json` because `nsh package` flags cannot express a per-platform icon or capabilities.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../apps/showcase");

type Json = Record<string, unknown>;

/** The version a release tag names: `v1.2.3` or `v1.2.3-beta.1`. */
export function versionFromTag(tag: string): string {
  const version = tag.replace(/^v/, "");
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
    throw new Error(`release tag must look like v1.2.3: ${JSON.stringify(tag)}`);
  }
  return version;
}

/** The release `nsh.json`: the overlay replaces top-level keys, plus the tag's version and CI build. */
export function mergeReleaseConfig(base: Json, release: Json, tag: string, build: number): Json {
  if (!Number.isInteger(build) || build < 1) {
    throw new Error(`build must be a positive integer: ${String(build)}`);
  }
  return {
    ...base,
    ...release,
    version: versionFromTag(tag),
    build,
  };
}

function valueAfter(args: string[], flag: string): string | undefined {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const tag = valueAfter(args, "--tag") ?? "v0.0.0";
  const build = Number(valueAfter(args, "--build") ?? "1");
  const out = valueAfter(args, "--out");

  const base = JSON.parse(fs.readFileSync(path.join(appRoot, "nsh.json"), "utf8")) as Json;
  const release = JSON.parse(fs.readFileSync(path.join(appRoot, "release.json"), "utf8")) as Json;
  const merged = mergeReleaseConfig(base, release, tag, build);
  const text = `${JSON.stringify(merged, null, 2)}\n`;

  if (out) {
    fs.writeFileSync(path.resolve(process.cwd(), out), text);
  } else {
    process.stdout.write(text);
  }
}
