/**
 * Prepare a release pull request: validate `X.Y.Z`, bump the CLI and derived files, and print the
 * release notes plus the commands still to run (CONTRIBUTING.md, Releasing). It never creates a
 * branch, commits or pushes; the release runbook does those around it.
 *
 *   bun run release:prepare X.Y.Z
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type SemVer = {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
};

const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

/** Parse a strict semver version (`X.Y.Z`, optional pre-release and build); `null` if invalid. */
export function parseSemver(value: string): SemVer | null {
  const match = SEMVER.exec(value);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split(".") : [],
  };
}

/** Semver precedence: negative when `a` < `b`, positive when `a` > `b`, 0 when equal. */
export function compareSemver(a: SemVer, b: SemVer): number {
  for (const key of ["major", "minor", "patch"] as const) {
    if (a[key] !== b[key]) return a[key] - b[key];
  }
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
  if (a.prerelease.length === 0) return 1;
  if (b.prerelease.length === 0) return -1;
  for (let index = 0; index < Math.min(a.prerelease.length, b.prerelease.length); index++) {
    const left = a.prerelease[index]!;
    const right = b.prerelease[index]!;
    if (left === right) continue;
    const leftNumber = /^\d+$/.test(left);
    const rightNumber = /^\d+$/.test(right);
    if (leftNumber && rightNumber) return Number(left) - Number(right);
    if (leftNumber) return -1;
    if (rightNumber) return 1;
    return left < right ? -1 : 1;
  }
  return a.prerelease.length - b.prerelease.length;
}

/** Throw unless `next` is valid semver and greater than `current`. */
export function validateReleaseVersion(next: string, current: string): void {
  const nextVersion = parseSemver(next);
  if (!nextVersion) {
    throw new Error(`"${next}" is not a valid semver version (X.Y.Z)`);
  }
  const currentVersion = parseSemver(current);
  if (!currentVersion) {
    throw new Error(`current version "${current}" is not valid semver`);
  }
  if (compareSemver(nextVersion, currentVersion) <= 0) {
    throw new Error(`${next} must be greater than current version ${current}`);
  }
}

/** Replace the first `"version"` field in a package.json, keeping its formatting. */
export function replacePackageVersion(source: string, version: string): string {
  if (!parseSemver(version)) {
    throw new Error(`"${version}" is not a valid semver version (X.Y.Z)`);
  }
  const field = /("version"\s*:\s*")([^"]*)(")/;
  if (!field.test(source)) throw new Error("package.json has no version field");
  return source.replace(field, (_, before: string, _old: string, after: string) => {
    return `${before}${version}${after}`;
  });
}

const COMPATIBILITY = /(shadcn-nsh )(\d+\.\d+\.x)( (?:requires|需要) NSH CLI v)(\d+(?:\.\d+)*)/g;

/** Rewrite the README compatibility line to `major.minor.x` and `engines.nsh`. */
export function updateCompatibility(source: string, version: string, nshVersion: string): string {
  const parsed = parseSemver(version);
  if (!parsed) throw new Error(`"${version}" is not a valid semver version (X.Y.Z)`);
  const engine = nshVersion.replace(/^v/, "");
  if (!/^\d+(?:\.\d+)*$/.test(engine)) {
    throw new Error(`engines.nsh "${nshVersion}" is not a valid NSH version`);
  }
  let found = 0;
  const updated = source.replace(
    COMPATIBILITY,
    (_, head: string, _minor: string, tail: string, _nsh: string) => {
      found += 1;
      return `${head}${parsed.major}.${parsed.minor}.x${tail}${engine}`;
    },
  );
  if (found === 0) {
    throw new Error("no compatibility line (shadcn-nsh X.Y.x requires/需要 NSH CLI vX.Y) found");
  }
  return updated;
}

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function run(args: string[]): void {
  const [command, ...rest] = args;
  const result = spawnSync(command!, rest, { cwd: rootDir, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${args.join(" ")} failed (exit ${result.status ?? "signal"})`);
  }
}

function capture(args: string[]): string {
  const [command, ...rest] = args;
  const result = spawnSync(command!, rest, { cwd: rootDir, encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = result.stderr?.trim() || `exit ${result.status ?? "signal"}`;
    throw new Error(`${args.join(" ")} failed: ${detail}`);
  }
  return result.stdout;
}

function main(argv: string[]): number {
  const [version, ...extra] = argv;
  if (!version || extra.length > 0) {
    console.error("usage: bun run release:prepare X.Y.Z");
    return 2;
  }
  try {
    const cliPkgPath = path.join(rootDir, "packages/cli/package.json");
    const cliPkg = JSON.parse(fs.readFileSync(cliPkgPath, "utf8")) as { version: string };
    validateReleaseVersion(version, cliPkg.version);

    const dirty = capture(["git", "status", "--porcelain"]);
    if (dirty.trim() !== "") {
      throw new Error("working tree is not clean; commit or stash changes first");
    }

    const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8")) as {
      engines?: { nsh?: string };
    };
    const nshVersion = rootPkg.engines?.nsh;
    if (!nshVersion) throw new Error("root package.json has no engines.nsh");

    // Check both READMEs can be updated before writing either.
    const readmes = (["README.md", "README.zh.md"] as const).map((name) => {
      const file = path.join(rootDir, name);
      const source = fs.readFileSync(file, "utf8");
      return { file, next: updateCompatibility(source, version, nshVersion) };
    });

    const packageSource = fs.readFileSync(cliPkgPath, "utf8");
    fs.writeFileSync(cliPkgPath, replacePackageVersion(packageSource, version));

    run(["bun", "install"]);
    run(["bun", "run", "catalog"]);
    for (const readme of readmes) fs.writeFileSync(readme.file, readme.next);
    run(["bun", "run", "registry:build"]);

    const notes = capture(["bun", "run", "release:notes"]);
    console.log("\nRelease notes:\n");
    process.stdout.write(notes.endsWith("\n") ? notes : `${notes}\n`);
    console.log(
      [
        "",
        "Next commands:",
        "  bun run check && bun run test:install",
        `  git add -A && git commit -m "chore(release): v${version}"`,
        `  git push -u origin chore/release-v${version}`,
        "  # after CI is green and the pull request is squash-merged:",
        "  git switch main && git pull",
        `  git tag v${version} && git push origin v${version}`,
        `  bun run release:verify v${version}`,
      ].join("\n"),
    );
    return 0;
  } catch (error) {
    console.error(`release:prepare: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

if (import.meta.main) process.exit(main(process.argv.slice(2)));
