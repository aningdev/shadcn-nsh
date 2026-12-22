// The user's display preferences — the theme, its accent, light or dark, the language — applied while the app
// runs and kept in its storage for the next start. What an app offers is plain data
// (`PreferencesSpec`): a settings screen draws its choices from it, and an agent can read or send
// the same JSON. The stored value is that data too, one JSON object under one key of `Storage`.
//
// `Storage` is the one store NSH keeps on every platform: `storage.json` in the app's data directory
// on macOS, iOS, Windows, Linux and Android, the browser's `localStorage` on the web, memory in
// `nsh test`. Reading it is a promise, so an entry that `await`s `restore()` at its top level draws
// its first frame in the kept choice; called without `await`, the first frame shows the defaults.
// The window material is not a preference of its own: it follows the theme (`windowBackdrop()`).

import { setColorScheme, signal, Storage, untracked } from "nsh";
import { setLocale, type LocaleTag } from "nsh/i18n";

import { selectTheme, type AccentChoice, type AppTheme } from "../../theme";

/** Light, dark, or whatever the system shows. */
export type Appearance = "system" | "light" | "dark";

/** Every appearance, in the order a menu lists them. */
export const APPEARANCES: readonly Appearance[] = ["system", "light", "dark"];

/**
 * What the app offers, as data: each preference's options and its default. Leave a preference out
 * and the app neither keeps nor applies it. Serializable: no functions, no elements.
 */
export interface PreferencesSpec {
  /** The `Storage` key the choices are kept under, as one JSON object. */
  readonly key: string;
  /** The themes the app offers, by id (the app maps an id to a theme in `createPreferences`). */
  readonly theme?: { readonly options: readonly string[]; readonly default: string };
  /**
   * The accents the app offers: `"theme"` for the theme's own palette, `"system"` for the
   * platform's accent (the theme's own on the web, iOS and the terminal, which report none), or a
   * `#rrggbb` colour every theme takes as its primary. `null` is what each theme states itself.
   */
  readonly accent?: {
    readonly options: readonly AccentChoice[];
    readonly default: AccentChoice | null;
  };
  /** The appearances the app offers (all three when left out). */
  readonly appearance?: {
    readonly options?: readonly Appearance[];
    readonly default: Appearance;
  };
  /** The languages the app offers, by BCP 47 tag; `null` follows the device's language. */
  readonly locale?: {
    readonly options: readonly string[];
    readonly default: string | null;
  };
}

/** The choices a spec describes, one field for each preference it offers. */
export type Preferences<S extends PreferencesSpec = PreferencesSpec> = {
  -readonly [
    K in keyof S as K extends "key" ? never : undefined extends S[K] ? never : K
  ]: K extends "theme"
    ? S extends { theme: { options: readonly (infer T)[] } }
      ? T
      : never
    : K extends "accent"
      ? S extends { accent: { options: readonly (infer A)[] } }
        ? A | null
        : never
      : K extends "appearance"
        ? Appearance
        : K extends "locale"
          ? S extends { locale: { options: readonly (infer L)[] } }
            ? L | null
            : never
          : never;
};

/** The choices of any spec, as the store handles them inside. */
type Choices = {
  theme?: string;
  accent?: AccentChoice | null;
  appearance?: Appearance;
  locale?: string | null;
};

/** What the app does with a choice that is not data: the theme each id draws in. */
export interface PreferencesOptions {
  /**
   * The theme an id draws in: a theme, a promise of one (a theme loaded on demand), or `null` for
   * the build-time preset. Needed when the spec offers themes. `restore()` waits for a promise; one
   * that fails is logged, and the theme on screen stays.
   */
  theme?: (id: string) => AppTheme | null | Promise<AppTheme | null>;
}

/** The app's preferences while it runs. */
export interface PreferencesStore<S extends PreferencesSpec> {
  /** What the app offers, as it was given. */
  readonly spec: S;
  /** The choices in effect. Reactive. */
  value(): Preferences<S>;
  /** Applies the choices kept from an earlier run (the defaults when none are kept), and follows
   * the ones another tab or view of the app keeps from then on. Call it once, before `mount`. It
   * settles once they are drawn: a theme loaded on demand has arrived. */
  restore(): Promise<void>;
  /** Applies `next` at once and keeps the whole set. A choice the spec does not offer is ignored. */
  set(next: Partial<Preferences<S>>): void;
}

/**
 * The app's theme, accent, appearance and language: each applied at once (`selectTheme`, `setColorScheme`,
 * `setLocale` redraw what reads them, so nothing reloads) and kept in `Storage` for the next start.
 *
 * ```ts
 * const preferences = createPreferences(
 *   { key: "preferences", theme: { options: ["native", "apple"], default: "native" },
 *     appearance: { default: "system" }, locale: { options: ["en", "zh"], default: null } },
 *   { theme: (id) => (id === "apple" ? apple : nativeTheme()) },
 * );
 * await preferences.restore();
 * ```
 */
export function createPreferences<const S extends PreferencesSpec>(
  spec: S,
  options: PreferencesOptions = {},
): PreferencesStore<S> {
  const current = signal<Choices>(defaults(spec));
  let restored = false;
  // The choices the theme was asked for last: one still loading when another is chosen is dropped.
  let wanted: Choices | null = null;

  /** Applies what changed; the promise is a theme still loading. */
  const apply = (next: Choices, previous: Choices | null): Promise<void> | void => {
    let loading: Promise<void> | void = undefined;
    // One switch for both: the accent is drawn into the theme it is chosen under.
    if (
      (spec.theme || spec.accent) &&
      (!previous || next.theme !== previous.theme || next.accent !== previous.accent)
    ) {
      loading = applyTheme(next);
    }
    if (spec.appearance && next.appearance !== previous?.appearance) {
      setColorScheme(next.appearance!);
    }
    if (spec.locale && next.locale !== previous?.locale) {
      setLocale((next.locale ?? null) as LocaleTag | null);
    }
    return loading;
  };

  const applyTheme = (next: Choices): Promise<void> | void => {
    wanted = next;
    const accent = next.accent ?? null;
    const theme = (next.theme === undefined ? null : options.theme?.(next.theme)) ?? null;
    if (!isPromise(theme)) {
      selectTheme(theme, accent);
      return;
    }
    return theme.then(
      (loaded) => {
        if (wanted === next) selectTheme(loaded, accent);
      },
      (error: unknown) => console.error(`The theme "${next.theme}" did not load.`, error),
    );
  };

  const keep = (value: Choices) => {
    // Past the quota, or storage the browser refuses: the choice still holds for this run.
    Storage.setItem(spec.key, JSON.stringify(value)).catch(() => {});
  };

  return {
    spec,
    value: () => current() as Preferences<S>,
    async restore() {
      const kept = parse(spec, await Storage.getItem(spec.key));
      const loading = apply(kept, restored ? untracked(current) : null);
      current.set(kept);
      if (restored) return loading;
      restored = true;
      // Another tab of the app on the web, or another view embedding it, kept a choice: this one
      // follows. Desktop windows share one JS context, so they never need this.
      Storage.on("change", (change) => {
        if (change.key != null && change.key !== spec.key) return;
        const next = parse(spec, change.value ?? null);
        void apply(next, untracked(current));
        current.set(next);
      });
      await loading;
    },
    set(next) {
      const previous = untracked(current);
      const merged = parse(spec, JSON.stringify({ ...previous, ...next }));
      void apply(merged, previous);
      current.set(merged);
      keep(merged);
    },
  };
}

/** The defaults of every preference `spec` offers. */
function defaults(spec: PreferencesSpec): Choices {
  const value: Record<string, unknown> = {};
  if (spec.theme) value.theme = spec.theme.default;
  if (spec.accent) value.accent = spec.accent.default;
  if (spec.appearance) value.appearance = spec.appearance.default;
  if (spec.locale) value.locale = spec.locale.default;
  return value as Choices;
}

/**
 * The choices `stored` holds, each checked against what `spec` offers now: a field missing, of the
 * wrong kind or no longer offered (a theme the app dropped) falls back to its default, and a stored
 * value that is not JSON keeps every default.
 */
function parse(spec: PreferencesSpec, stored: string | null): Choices {
  const value = defaults(spec) as Record<string, unknown>;
  let kept: Record<string, unknown> = {};
  try {
    const parsed: unknown = stored === null ? null : JSON.parse(stored);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      kept = parsed as Record<string, unknown>;
    }
  } catch {
    // Not JSON: an entry written by something else under this key. The defaults stand.
  }
  if (spec.theme && spec.theme.options.includes(kept.theme as string)) value.theme = kept.theme;
  if (spec.accent) {
    if (kept.accent === null) value.accent = null;
    else if (spec.accent.options.includes(kept.accent as AccentChoice)) value.accent = kept.accent;
  }
  if (spec.appearance) {
    const offered = spec.appearance.options ?? APPEARANCES;
    if (offered.includes(kept.appearance as Appearance)) value.appearance = kept.appearance;
  }
  if (spec.locale) {
    if (kept.locale === null) value.locale = null;
    else if (spec.locale.options.includes(kept.locale as string)) value.locale = kept.locale;
  }
  return value as Choices;
}

/** A theme still loading: its `then`. */
function isPromise<T>(value: T | Promise<T>): value is Promise<T> {
  return typeof (value as { then?: unknown } | null)?.then === "function";
}
