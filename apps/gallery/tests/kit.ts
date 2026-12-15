import type { open } from "nsh/test";

export type App = Awaited<ReturnType<typeof open>>;

/** The value a `key:value` probe line carries for `prefix`, or the empty string. */
export const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length) ?? "";

/** The value of a `key:value` probe line, or the empty string. */
export const read = (texts: string[], key: string) =>
  texts.find((line) => line.startsWith(`${key}:`))?.slice(key.length + 1) ?? "";

/** Whether any probe line is exactly `line`. */
export const has = (texts: string[], line: string) => texts.includes(line);

/** The resolved fill of the view matching `selector`. */
export const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

/** The resolved ink of the span labelled `label`. */
export const ink = (app: App, label: string) => app.spanStyle(`text:${label}`)?.color;
