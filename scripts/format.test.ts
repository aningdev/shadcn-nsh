import { describe, expect, test } from "bun:test";

import { formatFiles } from "./format";

describe("formatFiles", () => {
  test("formats files outside the repository at the repository's printWidth", async () => {
    const unbroken =
      "foo(argument0, argument1, argument2, argument3, argument4, argument5, argument6, argument7);";
    const formatted = await formatFiles(new Map([["nested/example.ts", `${unbroken}\n`]]));
    expect(formatted.get("nested/example.ts")).toBe(`${unbroken}\n`);
  });

  test("throws with Bun's message when a file cannot be formatted", async () => {
    await expect(formatFiles(new Map([["bad.ts", "const = ;\n"]]))).rejects.toThrow(
      "Variable declaration expected",
    );
  });
});
