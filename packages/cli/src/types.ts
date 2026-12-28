import packageJson from "../package.json" with { type: "json" };

export type RegistryFile = {
  path: string;
  type: string;
  target?: string;
  content?: string;
  /**
   * Set when `content` is not the file's UTF-8 text: base64 of the raw bytes. Omitted for text,
   * including text that contains every byte except NUL. `build` decides; a file with NUL, or one
   * that is not valid UTF-8, is binary.
   */
  encoding?: "base64";
};

/**
 * One native NSH module (`nshm`) declared by a registry item: either a bare version spec
 * (`"nsh-system-controls@^0.3"`) or an object scoping native Cargo linking to `targets` and
 * aliasing other targets to a shipped JS/TSX stand-in (`alias`).
 */
export type NshDependencySpec = {
  name: string;
  targets?: string[];
  alias?: string;
};

export type NshDependency = string | NshDependencySpec;

/** The one platform a component works on, when it does not work on all of them. */
export type RegistryPlatform = "desktop" | "mobile";

/** Free-form per-item metadata: other keys pass through, `platform` is checked. */
export type RegistryMeta = {
  platform?: RegistryPlatform;
  [key: string]: unknown;
};

export type RegistryItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  meta?: RegistryMeta;
  registryDependencies?: string[];
  dependencies?: string[];
  /**
   * The NSH modules (`nshm`) its files import, installed with `nsh add` into the app's
   * `nsh.json` (`nsh-system-controls@^0.3`). An item that declares one is not a TypeScript
   * module: `shadcn-nsh add` copies its files and the app builds it with Rust on the declared
   * targets from then on, so the library's own manifest (`nsh.json`) never exports it.
   */
  nshDependencies?: NshDependency[];
  files: RegistryFile[];
};

/**
 * A file the registry used to install and no longer does. `from` and `to` are install paths, an
 * item file's `target` (`lib/ui/surface.tsx`). Omitting `to` means the file was removed.
 */
export type RegistryMove = {
  from: string;
  to?: string;
};

export type Registry = {
  name: string;
  homepage: string;
  items: RegistryItem[];
  /** Renames and deletions since v0.27.0, for `diff` and `update` to point at. */
  moved?: RegistryMove[];
};

/** One item as `index.json` lists it: everything `add` / `list` need, without the file contents. */
export type RegistryIndexItem = Pick<
  RegistryItem,
  "name" | "type" | "title" | "description" | "files"
>;

/** `public/r/index.json`: the catalog `list` and `add --all` read. */
export type RegistryIndex = {
  name: string;
  homepage: string;
  items: RegistryIndexItem[];
  /** The same `moved` list `registry.json` declares. `build` copies it here. */
  moved?: RegistryMove[];
};

export type NshUiConfig = {
  registry: string;
  /**
   * The `registry:theme` item this app installs: `theme` (the library's own) or another theme's
   * item such as `theme-shadcn`. A component's `theme` dependency resolves to it, so `add` after
   * `init --theme shadcn` keeps the app's theme instead of writing the build-time one back.
   */
  theme: string;
  aliases: {
    ui: string;
    lib: string;
    theme: string;
  };
  /**
   * What this CLI last wrote, so `update` can tell a file the registry has since changed from
   * one the app edited. Keys are posix paths relative to the directory that holds this file;
   * values are the first 16 hex characters of the sha256 of the bytes written (imports already
   * rewritten). `theme.json` is absent: the app owns its colors. An app installed before the
   * record existed has no `files`, and `update` then treats every difference as the app's edit.
   */
  files?: Record<string, string>;
};

/**
 * The registry published with the release this CLI came from: the files it reads are the ones its
 * own version wrote, so a newer release never changes what an installed app's `add` fetches.
 */
export const DEFAULT_REGISTRY = `https://raw.githubusercontent.com/aningdev/shadcn-nsh/v${packageJson.version}/public/r/{name}.json`;

/** The registry type of an app template: files at the app's root, which `create` starts an app from. */
export const TEMPLATE_TYPE = "registry:template";

/** The theme item every component depends on, and the one an app gets when it names none. */
export const DEFAULT_THEME = "theme";

/**
 * The item that picks a theme per platform at run time (`nativeTheme()`). It ships no data of its
 * own: an app on it is built on the NSH Gallery theme, and gets Apple's, Material's, WinUI 3's and
 * NSH Gallery's under `themes/` for `selectTheme(nativeTheme())`.
 */
export const NATIVE_THEME = "theme-native";

/**
 * The themes `init --theme` takes, by the name on the command line: the item each one installs.
 * The core themes and `native` first, then the style presets.
 */
export const THEMES = {
  "nsh-gallery": DEFAULT_THEME,
  shadcn: "theme-shadcn",
  apple: "theme-apple",
  material: "theme-material",
  winui: "theme-winui",
  native: NATIVE_THEME,
  heroui: "theme-heroui",
  coss: "theme-coss",
  "solid-glass": "theme-solid-glass",
  bisel: "theme-bisel",
  win98: "theme-win98",
  winxp: "theme-winxp",
  arwes: "theme-arwes",
  "system-css": "theme-system-css",
  retroui: "theme-retroui",
  webtui: "theme-webtui",
  omarchy: "theme-omarchy",
  glisse: "theme-glisse",
  aqua: "theme-aqua",
  nes: "theme-nes",
} as const;

export type ThemeName = keyof typeof THEMES;

export const isThemeName = (value: string): value is ThemeName => value in THEMES;

/** The registry item `init --theme <name>` installs; an unknown name is the command's error. */
export function themeItem(name: string): string {
  if (!isThemeName(name)) {
    const options = Object.keys(THEMES).join(", ");
    throw new Error(`Unknown theme "${name}". Choose one of: ${options}.`);
  }
  return THEMES[name];
}

export const DEFAULT_CONFIG = (): NshUiConfig => ({
  registry: DEFAULT_REGISTRY,
  theme: DEFAULT_THEME,
  aliases: {
    ui: "./components/ui",
    lib: "./lib/ui",
    theme: "./lib/ui/theme",
  },
});
