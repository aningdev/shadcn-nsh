import { availableLocales } from "nsh/i18n";
import type { App } from "nsh/test";

/**
 * The language the library's own words show in, found by a label on the screen: `label` gives it in
 * each language. Headless the app runs in English; on a real platform, in the user's language, which
 * `open` cannot set. Give the result to `t` as its `locale`.
 */
export async function languageOf(app: App, label: (locale: string) => string): Promise<string> {
  const shown = () => availableLocales().find((locale) => app.count(`label:${label(locale)}`) > 0);
  await app.waitUntil(() => shown() !== undefined);
  return shown()!;
}
