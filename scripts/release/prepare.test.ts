import { describe, expect, test } from "bun:test";

import {
  compareSemver,
  parseSemver,
  replacePackageVersion,
  updateCompatibility,
  validateReleaseVersion,
} from "./prepare";

describe("release:prepare version checks", () => {
  test("parses strict semver versions", () => {
    expect(parseSemver("0.20.0")).toEqual({ major: 0, minor: 20, patch: 0, prerelease: [] });
    expect(parseSemver("1.2.3-beta.1+build")).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: ["beta", "1"],
    });
    for (const invalid of ["1.2", "v1.2.3", "01.2.3", "1.02.3", "1.2.3-", ""]) {
      expect(parseSemver(invalid)).toBeNull();
    }
  });

  test("orders versions by semver precedence", () => {
    const order = [
      "0.20.0",
      "0.20.1",
      "0.21.0",
      "1.0.0-alpha",
      "1.0.0-alpha.1",
      "1.0.0-beta",
      "1.0.0",
    ];
    for (let index = 1; index < order.length; index++) {
      const before = parseSemver(order[index - 1]!);
      const after = parseSemver(order[index]!);
      expect(before && after && compareSemver(before, after)).toBeLessThan(0);
    }
  });

  test("accepts a greater version and rejects equal, older or invalid ones", () => {
    expect(() => validateReleaseVersion("0.20.1", "0.20.0")).not.toThrow();
    expect(() => validateReleaseVersion("0.21.0", "0.20.0")).not.toThrow();
    expect(() => validateReleaseVersion("1.0.0", "0.20.0")).not.toThrow();
    expect(() => validateReleaseVersion("0.20.0", "0.20.0")).toThrow("greater than");
    expect(() => validateReleaseVersion("0.19.9", "0.20.0")).toThrow("greater than");
    expect(() => validateReleaseVersion("next", "0.20.0")).toThrow("not a valid semver");
  });

  test("replaces only the version field of package.json", () => {
    const source = `{\n  "name": "shadcn-nsh",\n  "version": "0.20.0",\n  "private": false\n}\n`;
    expect(replacePackageVersion(source, "0.21.0")).toBe(
      `{\n  "name": "shadcn-nsh",\n  "version": "0.21.0",\n  "private": false\n}\n`,
    );
    expect(() => replacePackageVersion(source, "0.21")).toThrow("not a valid semver");
    expect(() => replacePackageVersion(`{"name":"shadcn-nsh"}`, "0.21.0")).toThrow(
      "no version field",
    );
  });
});

describe("release:prepare README compatibility line", () => {
  test("updates the English line's minor and NSH CLI version", () => {
    const source =
      "shadcn-nsh 0.20.x requires NSH CLI v0.9.0. Older releases: read the README at its tag.\n";
    expect(updateCompatibility(source, "0.21.0", "v0.9.0")).toBe(
      "shadcn-nsh 0.21.x requires NSH CLI v0.9.0. Older releases: read the README at its tag.\n",
    );
    expect(updateCompatibility(source, "0.21.1", "0.10.0")).toBe(
      "shadcn-nsh 0.21.x requires NSH CLI v0.10.0. Older releases: read the README at its tag.\n",
    );
  });

  test("updates the Chinese line's minor and NSH CLI version", () => {
    const source = "shadcn-nsh 0.20.x 需要 NSH CLI v0.9.0。旧版本的要求见对应 tag 下的 README。\n";
    expect(updateCompatibility(source, "1.0.0", "v0.9.0")).toBe(
      "shadcn-nsh 1.0.x 需要 NSH CLI v0.9.0。旧版本的要求见对应 tag 下的 README。\n",
    );
  });

  test("fails when there is no compatibility line", () => {
    expect(() => updateCompatibility("# shadcn-nsh\n", "0.21.0", "v0.9.0")).toThrow(
      "no compatibility line",
    );
    expect(() => updateCompatibility("shadcn-nsh 0.20.x", "0.21.0", "v0.9.0")).toThrow(
      "no compatibility line",
    );
  });
});
