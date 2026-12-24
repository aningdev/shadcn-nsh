// The app's window as the desktops have one: its menu bar and the material behind its content.
//
// This is the app's own file, yours to change: which menus an app has is its decision. `AppWindow`
// wraps the app's root. On macOS, Windows and Linux it sets the application menu from data
// (`appMenuItems`): the app menu on macOS, File, Edit, View, the app's own menus, a Go menu made
// from the app's destinations (⌘1…⌘9 for the first nine) and Window. It keeps the window's
// material in step with the active theme (`windowBackdrop()`), so a theme switch changes the Mica
// or the sidebar glass with it, and it can change the window's title bar while the app runs. What
// `nsh.json`'s `window` says is the window as it opens; `AppWindow` changes it from there.
//
// The phones and the web have no window of the app's own: there `AppWindow` draws its children
// and nothing else.
//
// A page's actions stay out of the menu bar unless the app puts them there: `navPageActionMenu`
// turns a page's action data into a menu the app passes in `menus`.
import type { JSX } from "nsh";
import { effect, platform } from "nsh";
import {
  type Backdrop,
  currentWindow,
  isAvailable as ownWindow,
  Menu,
  type MenuItem as ApplicationMenuItem,
  type TitleBarOptions,
} from "nsh/desktop";
import { t } from "nsh/i18n";

import { menubarItems, type MenubarMenuItem } from "@/components/ui/menubar";
import type { NavPageActionItem, NavPageActionReason } from "@/components/ui/nav-stack";
import type { NavDestination } from "@/components/ui/nav-tabs";
import { type ChangeDetails, changeDetails, inputSource } from "@/lib/ui/state";
import { windowBackdrop } from "@/lib/ui/theme";

/** How the Go menu chose a destination: a row, or the row of the one already shown. */
export type AppWindowMenuReason = "menuSelect" | "reselect";

/** What `appMenuItems` builds the application menu from. */
export type AppMenuOptions = {
  /** The app's top-level destinations: the Go menu, the first nine on ⌘1…⌘9 (Ctrl elsewhere). */
  destinations?: readonly NavDestination[];
  /** The id of the destination shown: its row in the Go menu is checked. */
  value?: string;
  /** A row of the Go menu was chosen. */
  onValueChange?: (id: string, details: ChangeDetails<AppWindowMenuReason>) => void;
  /** The rows of the File menu (New, Open…), as data. Off macOS the menu also ends with Settings…
   * and Quit, so it is there without rows of the app's; on macOS it shows only with some. */
  fileMenu?: readonly (MenubarMenuItem | null | undefined | false)[];
  /** The app's other menus (Format, a document's menus), as data: each a submenu item, between
   * View and Go. An item may name a keymap `command` for its shortcut. */
  menus?: readonly (MenubarMenuItem | null | undefined | false)[];
  /** The app menu's Settings… row on macOS (⌘,), the File menu's elsewhere. Left out without it. */
  onSettings?: () => void;
};

/** `AppWindow`'s props: the application menu's data, the window's material and its title bar. */
export type AppWindowProps = AppMenuOptions & {
  /** Set the application menu from the props.
   * @default true
   */
  menuBar?: boolean;
  /** The material behind the window's content: `"theme"` follows the active theme (the window
   * keeps the material `nsh.json` declares while the theme asks for one), a material sets it, and
   * `false` leaves the window as it opened.
   * @default "theme"
   */
  backdrop?: "theme" | Backdrop | false;
  /** The window's title bar while the app runs: its style, height, and where the system's buttons
   * sit in a hidden one (`controlsOffset`). Left out, it stays as `nsh.json` opened it. */
  titleBar?: TitleBarOptions;
  /** The app. */
  children: JSX.Element;
};

/** The first nine destinations' shortcuts: ⌘1…⌘9 on macOS, Ctrl+1…9 elsewhere. */
const GO_SHORTCUTS = 9;

/**
 * The application menu as data, from the app's destinations and menus: what `AppWindow` hands
 * `Menu.setApplicationMenu`, for an app that sets the menu itself. The rows are the platform's own
 * where it has one (the edit, window and app roles carry their system labels and shortcuts).
 */
export function appMenuItems(
  options: AppMenuOptions = {},
): (ApplicationMenuItem | null | undefined | false)[] {
  const mac = platform.os === "macos";
  const settings = options.onSettings
    ? { label: t("app.menu.settings"), shortcut: "mod+,", onSelect: options.onSettings }
    : null;
  const appMenu: ApplicationMenuItem | null = mac
    ? {
        // macOS titles the first menu with the app's name, whatever its label.
        label: "App",
        submenu: [
          { role: "about" },
          { type: "separator" },
          settings,
          settings && { type: "separator" },
          { role: "hide" },
          { role: "hideOthers" },
          { role: "showAll" },
          { type: "separator" },
          { role: "quit" },
        ],
      }
    : null;
  // Off macOS the settings and Quit belong to File, after the app's rows.
  const fileRows = menubarItems(options.fileMenu ?? []).filter(
    (item): item is ApplicationMenuItem => item != null && item !== false,
  );
  const fileTail: (ApplicationMenuItem | null)[] = mac
    ? []
    : [
        fileRows.length > 0 ? { type: "separator" } : null,
        settings,
        settings && { type: "separator" },
        { role: "quit" },
      ];
  const file: ApplicationMenuItem | null =
    fileRows.length > 0 || fileTail.length > 0
      ? { label: t("app.menu.file"), submenu: [...fileRows, ...fileTail] }
      : null;
  const destinations = options.destinations ?? [];
  const go: ApplicationMenuItem | null =
    destinations.length > 0
      ? {
          label: t("app.menu.go"),
          submenu: destinations.map((destination, index) => ({
            label: destination.title,
            checked: destination.id === options.value,
            disabled: destination.disabled ?? false,
            ...(index < GO_SHORTCUTS ? { shortcut: `mod+${index + 1}` } : {}),
            onSelect: () =>
              options.onValueChange?.(
                destination.id,
                changeDetails<AppWindowMenuReason>({
                  reason: destination.id === options.value ? "reselect" : "menuSelect",
                  source: inputSource(),
                }),
              ),
          })),
        }
      : null;
  return [
    ...(appMenu ? [appMenu] : []),
    ...(file ? [file] : []),
    {
      label: t("app.menu.edit"),
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    { label: t("app.menu.view"), submenu: [{ role: "toggleFullScreen" }] },
    ...menubarItems(options.menus ?? []),
    ...(go ? [go] : []),
    {
      label: t("app.menu.window"),
      submenu: [{ role: "minimize" }, { role: "zoom" }, { type: "separator" }, { role: "close" }],
    },
  ];
}

/**
 * A page's actions as a menu of the application menu, for an app that puts them there (they stay in
 * the page's header either way). `label` is the menu's title; a row runs `onAction` with the
 * action's id, as the page's own `onAction` does. An action with `items` becomes a submenu.
 */
export function navPageActionMenu(
  label: string,
  actions: readonly NavPageActionItem[],
  onAction: (id: string, details: ChangeDetails<NavPageActionReason>) => void,
): MenubarMenuItem {
  const row = (action: NavPageActionItem): MenubarMenuItem =>
    action.items && action.items.length > 0
      ? { label: action.label, disabled: action.disabled ?? false, submenu: action.items.map(row) }
      : {
          label: action.label,
          disabled: action.disabled ?? false,
          ...(action.checked != null ? { checked: action.checked } : {}),
          ...(action.symbol ? { symbol: action.symbol } : {}),
          ...(action.shortcut ? { shortcut: action.shortcut } : {}),
          onSelect: () =>
            onAction(
              action.id,
              changeDetails<NavPageActionReason>({ reason: "menuSelect", source: inputSource() }),
            ),
        };
  return { label, submenu: actions.map(row) };
}

/**
 * The app's window: its application menu and its material on the desktops, its children
 * everywhere. Wrap the app's root in it, once.
 */
export function AppWindow(props: AppWindowProps) {
  // A window of the app's own is the desktops' (`nsh/desktop`); the phones and the web have the
  // system's screen or the browser's window, which the app does not dress.
  if (ownWindow) {
    // `currentWindow()` answers while the root renders, not after an `await` or in a handler.
    const win = currentWindow();
    effect(() => {
      if (props.menuBar === false) return;
      Menu.setApplicationMenu(
        appMenuItems({
          destinations: props.destinations,
          value: props.value,
          onValueChange: props.onValueChange,
          fileMenu: props.fileMenu,
          menus: props.menus,
          onSettings: props.onSettings,
        }),
      );
    });
    effect(() => {
      const backdrop = props.backdrop ?? "theme";
      if (backdrop === false) return;
      // platform: only macOS and Windows 11 draw a material behind a window; Linux's host has none.
      if (platform.os !== "macos" && platform.os !== "windows") return;
      win.set({ backdrop: backdrop === "theme" ? windowBackdrop() : backdrop });
    });
    effect(() => {
      if (props.titleBar) win.set({ titleBar: props.titleBar });
    });
  }
  return props.children;
}
