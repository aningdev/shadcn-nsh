import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const config = path.resolve(import.meta.dir, "../bunfig.toml");

/**
 * Format a map of file name to text with the repository's `bun fmt` configuration.
 *
 * The files are written to a temporary directory outside the repository so nested configs and
 * ignore patterns do not apply, then formatted in one `bun fmt` run and read back.
 */
export async function formatFiles(
  files: ReadonlyMap<string, string>,
): Promise<Map<string, string>> {
  const dir = await mkdtemp(path.join(tmpdir(), "nsh-format-"));
  try {
    for (const [name, text] of files) {
      const file = path.join(dir, name);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, text);
    }
    const result = spawnSync("bun", [`--config=${config}`, "fmt", "."], {
      cwd: dir,
      encoding: "utf8",
    });
    if (result.status !== 0) {
      const message = (result.stderr || result.stdout).trim();
      throw new Error(message || `bun fmt exited ${result.status}`);
    }
    const formatted = new Map<string, string>();
    for (const name of files.keys()) {
      formatted.set(name, await readFile(path.join(dir, name), "utf8"));
    }
    return formatted;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
