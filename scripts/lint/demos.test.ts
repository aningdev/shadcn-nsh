import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { demoLiterals } from "./demos";

const roots: string[] = [];

afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true });
});

function demo(source: string): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "nsh-demo-"));
  roots.push(root);
  const file = path.join(root, "demo.tsx");
  fs.writeFileSync(file, source);
  return file;
}

describe("demo axis coverage", () => {
  test("counts an axis only on the component's own part", () => {
    const file = demo('const view = <><Badge variant="info" /><Button variant="outline" /></>;\n');

    expect([...demoLiterals(file, new Set(["Badge"]))]).toEqual(["info"]);
  });

  test("counts a wrapper the demo defines, and the array a map iterates", () => {
    const file = demo(
      'const TONES = ["info", "success"];\nfunction Row() { return <Badge tone="neutral" />; }\nconst view = <>{TONES.map((tone) => <Badge tone={tone} />)}<Row /></>;\n',
    );

    expect([...demoLiterals(file, new Set(["Badge"]))].toSorted()).toEqual([
      "info",
      "neutral",
      "success",
    ]);
  });
});
