import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { captured } from "../testing/fixture";
import { DEFAULT_CONFIG, type RegistryItem } from "../types";
import { installItems } from "../utils/install";
import { binaryLabel } from "../utils/plan";
import { runBuild, utf8Text } from "./build";
import { runDiff } from "./diff";
import { runUpdate } from "./update";
import { runView } from "./view";

type Project = { root: string; app: string; output: string; bytes: Buffer; remove(): void };

function project(): Project {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-nsh-binary-"));
  const app = path.join(root, "app");
  const output = path.join(root, "public/r");
  fs.mkdirSync(app, { recursive: true });
  const bytes = Buffer.from([0, 1, 2, 255, 10]);
  fs.writeFileSync(path.join(root, "icon.bin"), bytes);
  fs.writeFileSync(path.join(root, "note.txt"), "héllo\n");
  fs.writeFileSync(path.join(root, "nul.txt"), Buffer.from("a\0b"));
  fs.writeFileSync(
    path.join(app, "nsh.json"),
    `${JSON.stringify({ name: "T", id: "dev.t", version: "0.0.0", build: 1 }, null, 2)}\n`,
  );
  // `diff` refuses an app with no nsh-ui.json. The registry flag overrides this URL.
  fs.writeFileSync(path.join(app, "nsh-ui.json"), "{}\n");
  fs.writeFileSync(
    path.join(root, "registry.json"),
    `${JSON.stringify(
      {
        name: "test",
        homepage: "",
        items: [
          {
            name: "mark",
            type: "registry:file",
            description: "A mark.",
            files: [
              { path: "icon.bin", type: "registry:file", target: "assets/icon.bin" },
              { path: "note.txt", type: "registry:file", target: "note.txt" },
              { path: "nul.txt", type: "registry:file", target: "nul.txt" },
            ],
          },
        ],
      },
      null,
      2,
    )}\n`,
  );
  return {
    root,
    app,
    output,
    bytes,
    remove: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

let current: Project | null = null;

afterEach(() => {
  current?.remove();
  current = null;
});

describe("binary registry files", () => {
  test("build stores bytes, install writes them back, and diff and view do not print them", async () => {
    current = project();
    expect(utf8Text(Buffer.from("héllo\n"))).toBe("héllo\n");
    expect(utf8Text(current.bytes)).toBeNull();
    expect(binaryLabel(8602)).toBe("binary, 8.4 KB");

    expect(await runBuild("./registry.json", { cwd: current.root, output: "./public/r" })).toBe(0);
    const built = JSON.parse(
      fs.readFileSync(path.join(current.output, "mark.json"), "utf8"),
    ) as RegistryItem;
    const icon = built.files[0]!;
    const note = built.files[1]!;
    const nul = built.files[2]!;
    expect(icon.encoding).toBe("base64");
    expect(Buffer.from(icon.content ?? "", "base64").equals(current.bytes)).toBe(true);
    expect(note.encoding).toBeUndefined();
    expect(note.content).toBe("héllo\n");
    expect(nul.encoding).toBe("base64");
    expect(built.files.some((file) => (file.content ?? "").includes("\u0000"))).toBe(false);

    const config = { ...DEFAULT_CONFIG(), registry: `file://${current.output}/{name}.json` };
    await installItems(current.app, config, [built]);
    expect(fs.readFileSync(path.join(current.app, "assets/icon.bin")).equals(current.bytes)).toBe(
      true,
    );
    const again = await captured(() => installItems(current!.app, config, [built]));
    expect(again.text).toContain("skip assets/icon.bin (identical)");

    fs.writeFileSync(path.join(current.app, "assets/icon.bin"), Buffer.from([0, 1, 2, 255, 11]));
    const diff = await captured(() =>
      runDiff(["mark"], { cwd: current!.app, registry: config.registry }),
    );
    expect(diff.result).toBe(1);
    expect(diff.text).toContain("assets/icon.bin  binary, 5 B");
    expect(diff.text).not.toContain(icon.content ?? "");

    // The registry's bytes change: a file the app left alone follows, one it edited stays.
    const next = Buffer.from([0, 9, 255]);
    fs.writeFileSync(path.join(current.root, "icon.bin"), next);
    await runBuild("./registry.json", { cwd: current.root, output: "./public/r" });
    const kept = await captured(() =>
      runUpdate([], { cwd: current!.app, registry: config.registry }),
    );
    expect(kept.text).toContain("kept assets/icon.bin");
    fs.writeFileSync(path.join(current.app, "assets/icon.bin"), current.bytes);
    const updated = await captured(() =>
      runUpdate([], { cwd: current!.app, registry: config.registry }),
    );
    expect(updated.text).toContain("update assets/icon.bin binary, 3 B");
    expect(fs.readFileSync(path.join(current.app, "assets/icon.bin")).equals(next)).toBe(true);

    const view = await captured(() =>
      runView(["mark"], { cwd: current!.app, registry: config.registry }),
    );
    expect(view.text).toContain("file assets/icon.bin  binary, 3 B");
    expect(view.text).toContain("héllo");
    expect(view.text).not.toContain(icon.content ?? "");
  });
});
