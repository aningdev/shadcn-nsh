import { describe, expect, test } from "bun:test";

import { dependencyProblems } from "./build";

describe("registry:ui dependencies", () => {
  test("none are allowed", () => {
    expect(
      dependencyProblems([
        { name: "button", type: "registry:ui", dependencies: [] },
        { name: "theme", type: "registry:theme", dependencies: ["some-package"] },
      ]),
    ).toEqual([]);
    expect(
      dependencyProblems([{ name: "button", type: "registry:ui", dependencies: ["some-package"] }]),
    ).toEqual(["registry.json: button (registry:ui) declares dependencies: some-package"]);
  });
});
