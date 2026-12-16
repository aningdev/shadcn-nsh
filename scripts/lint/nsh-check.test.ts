import { describe, expect, test } from "bun:test";

import { formatDiagnostics, parseReport, reportFails } from "./nsh-check";

const clean = {
  version: 1,
  ok: true,
  root: "/repo/apps/gallery",
  errors: 0,
  warnings: 0,
  diagnostics: [],
};

const unknownClass = {
  code: "nsh-unknown-class",
  severity: "warning",
  source: "nsh",
  file: "App.tsx",
  line: 12,
  column: 34,
  message: "unknown class `qzzy-not-a-class`",
};

describe("check:nsh", () => {
  test("a clean report passes", () => {
    const report = parseReport("apps/gallery", JSON.stringify(clean));
    expect(reportFails(report)).toBe(false);
    expect(formatDiagnostics("apps/gallery", report)).toEqual([]);
  });

  test("a warning fails even though nsh exits 0 for it", () => {
    const report = parseReport(
      "apps/gallery",
      JSON.stringify({ ...clean, warnings: 1, diagnostics: [unknownClass] }),
    );
    expect(reportFails(report)).toBe(true);
    expect(formatDiagnostics("apps/gallery", report)).toEqual([
      "apps/gallery/App.tsx:12:34 nsh-unknown-class unknown class `qzzy-not-a-class`",
    ]);
  });

  test("a type error fails and keeps its code and position", () => {
    const report = parseReport(
      "apps/showcase",
      JSON.stringify({
        ...clean,
        ok: false,
        errors: 1,
        diagnostics: [
          {
            code: "nsh-type-error",
            severity: "error",
            source: "typescript",
            file: "main.tsx",
            line: 3,
            column: 7,
            message: "Type 'string' is not assignable to type 'number'.",
          },
        ],
      }),
    );
    expect(reportFails(report)).toBe(true);
    expect(formatDiagnostics("apps/showcase", report)).toEqual([
      "apps/showcase/main.tsx:3:7 nsh-type-error Type 'string' is not assignable to type 'number'.",
    ]);
  });

  test("counts that disagree with ok still fail", () => {
    expect(reportFails(parseReport("apps/gallery", JSON.stringify({ ...clean, ok: false })))).toBe(
      true,
    );
    expect(
      reportFails(parseReport("apps/gallery", JSON.stringify({ ...clean, warnings: 1 }))),
    ).toBe(true);
  });

  test("refuses output that is not a report", () => {
    expect(() => parseReport("apps/gallery", "not json")).toThrow(/not JSON/);
    expect(() => parseReport("apps/gallery", "[]")).toThrow(/not an object/);
    expect(() =>
      parseReport("apps/gallery", JSON.stringify({ ...clean, diagnostics: [{}] })),
    ).toThrow(/missing a field/);
  });
});
