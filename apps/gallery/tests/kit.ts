import { open } from "nsh/test";

export type App = Awaited<ReturnType<typeof open>>;

/** Open a gallery fixture with the standard test options: macOS and reduced motion. */
export const openGallery = (
  fixture: string,
  options: NonNullable<Parameters<typeof open>[1]> = {},
): ReturnType<typeof open> => open(fixture, { platform: "macos", reducedMotion: true, ...options });

/** The value a `key:value` probe line carries for `prefix`, or the empty string. */
export const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length) ?? "";

/** The value of a `key:value` probe line, or the empty string. */
export const read = (texts: string[], key: string) =>
  texts.find((line) => line.startsWith(`${key}:`))?.slice(key.length + 1) ?? "";

/** The value of a `key:value` probe line, or null when the line is missing or empty. */
export const readNullable = (texts: string[], key: string): string | null => {
  const text = texts.find((line) => line.startsWith(`${key}:`))?.slice(key.length + 1);
  return text === undefined || text === "" ? null : text;
};

/** The value of the first probe line in `app` starting with `prefix`, asserting the line exists. */
export const findRequired = (app: App, prefix: string) => {
  const line = app.texts().find((text) => text.startsWith(prefix));
  if (line === undefined) throw new Error(`missing probe line ${prefix}`);
  return line.slice(prefix.length);
};

/** Whether any probe line is exactly `line`. */
export const has = (texts: string[], line: string) => texts.includes(line);

/** The resolved fill of the view matching `selector`. */
export const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

/** The resolved ink of the span labelled `label`. */
export const ink = (app: App, label: string) => app.spanStyle(`text:${label}`)?.color;
