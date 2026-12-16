/**
 * The nsh check gate: every app's source passes NSH's own check with no diagnostics. `nsh check`
 * runs TypeScript and the source checks (unknown classes, and whatever else NSH learns); its JSON
 * report carries every diagnostic with its file, position, rule code and message. A warning is
 * still a finding: the gate fails on any diagnostic, error or warning, and lists each one as
 * `file:line:column rule message`.
 *
 *   bun run check:nsh
 *
 * Why the report and not the process status: `nsh check` exits nonzero for type errors only, so
 * a warning (a misspelled class, say) would pass silently on its own.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

/** The apps the gate checks, relative to the repo root. `packages/ui` has standalone entries
 * whose imports are unresolved outside an app; they are not checked here. */
export const APPS = ["apps/gallery", "apps/website/demos", "apps/showcase", "apps/studio"] as const;

/** One diagnostic from `nsh check --format json`. */
export type Diagnostic = {
  code: string;
  severity: string;
  source?: string;
  file: string;
  line: number;
  column: number;
  message: string;
};

/** The JSON document `nsh check --format json` prints. */
export type Report = {
  version: number;
  ok: boolean;
  root?: string;
  errors: number;
  warnings: number;
  diagnostics: Diagnostic[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const diagnostic = (app: string, value: unknown): Diagnostic => {
  if (!isRecord(value)) throw new Error(`nsh check ${app}: diagnostic is not an object`);
  const { code, severity, source, file, line, column, message } = value;
  if (
    typeof code !== "string" ||
    typeof severity !== "string" ||
    typeof file !== "string" ||
    typeof line !== "number" ||
    typeof column !== "number" ||
    typeof message !== "string"
  ) {
    throw new Error(`nsh check ${app}: diagnostic is missing a field (${JSON.stringify(value)})`);
  }
  return {
    code,
    severity,
    ...(typeof source === "string" ? { source } : {}),
    file,
    line,
    column,
    message,
  };
};

/** Reads `nsh check --format json`'s output for `app`, rejecting anything that is not its report. */
export function parseReport(app: string, stdout: string): Report {
  let value: unknown;
  try {
    value = JSON.parse(stdout);
  } catch {
    throw new Error(`nsh check ${app}: output is not JSON (${stdout.trim().slice(0, 200)})`);
  }
  if (!isRecord(value)) throw new Error(`nsh check ${app}: report is not an object`);
  const { version, ok, root, errors, warnings, diagnostics } = value;
  if (
    typeof version !== "number" ||
    typeof ok !== "boolean" ||
    typeof errors !== "number" ||
    typeof warnings !== "number" ||
    !Array.isArray(diagnostics)
  ) {
    throw new Error(`nsh check ${app}: report is missing its counts or diagnostics`);
  }
  return {
    version,
    ok,
    ...(typeof root === "string" ? { root } : {}),
    errors,
    warnings,
    diagnostics: diagnostics.map((entry) => diagnostic(app, entry)),
  };
}

/** Whether the gate fails a report: any error, warning or diagnostic. */
export function reportFails(report: Report): boolean {
  return !report.ok || report.errors > 0 || report.warnings > 0 || report.diagnostics.length > 0;
}

/** Every diagnostic, one line each: `file:line:column rule message`. */
export function formatDiagnostics(app: string, report: Report): string[] {
  return report.diagnostics.map(
    (d) => `${app}/${d.file}:${d.line}:${d.column} ${d.code} ${d.message}`,
  );
}

function main(): void {
  const root = path.resolve(import.meta.dir, "../..");
  let failed = false;
  for (const app of APPS) {
    const run = spawnSync("nsh", ["check", app, "--format", "json"], {
      cwd: root,
      encoding: "utf8",
    });
    if (run.error) {
      console.error(`nsh check ${app}: ${run.error.message}`);
      failed = true;
      continue;
    }
    try {
      const report = parseReport(app, run.stdout);
      const lines = formatDiagnostics(app, report);
      for (const line of lines) console.error(line);
      if (reportFails(report)) {
        console.error(`nsh check ${app}: ${report.errors} error(s), ${report.warnings} warning(s)`);
        failed = true;
      } else if (run.status !== 0) {
        console.error(
          `nsh check ${app}: exited ${run.status} with no diagnostics${
            run.stderr.trim() ? `\n${run.stderr.trim()}` : ""
          }`,
        );
        failed = true;
      }
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      if (run.stderr.trim()) console.error(run.stderr.trim());
      failed = true;
    }
  }
  if (failed) process.exit(1);
  console.log(`nsh check: ${APPS.length} apps clean`);
}

if (import.meta.main) main();
