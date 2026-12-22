// A menubar: the look (`menubarLook`) and the `Menubar` that wears it.
//
// `nsh/base`'s `MenuBar` takes classes and no styles, so a part's box — its height, padding and
// type — is a class here too: `boxClasses` writes the values `menuItemLook`, `menuPopup` and
// `buttonLook` set in style as the arbitrary-value classes the base's slots can carry.

import { keymap, split } from "nsh";
import { MenuBar as BaseMenubar, type MenuBarProps as BaseMenubarProps } from "nsh/base";
import type { MenuItem as ApplicationMenuItem } from "nsh/desktop";

import { colors, metrics } from "../theme";
import { buttonLook } from "./button";
import { currentRowInk } from "./lib/feedback";
import { joinClass, lookClasses } from "./lib/look";
import { menuItemLook, menuItemNote, menuItemSize, menuPopup, menuSeparator } from "./menu";

/**
 * The classes of a menubar's parts. `nsh/base`'s `MenuBar` has no look of its own and only class
 * slots, so a part's box — its size, padding and type — goes in as arbitrary-value classes, with
 * the values `buttonLook`, `menuPopup`, `menuItemLook` and `menuItemNote` set in style.
 */
export type MenubarProps = Omit<
  BaseMenubarProps,
  "titleClass" | "popupClass" | "itemClass" | "shortcutClass" | "checkClass" | "separatorClass"
> & {
  /** A menu's title in the bar: the bar's quiet button, which takes the open fill while its menu is open (`aria-expanded:`). */
  titleClass?: string | null;
  /** A menu's popup, its submenus' too: the menu popup's surface. */
  popupClass?: string | null;
  /** A row, an item or a submenu's trigger: the menu row's fill, ink, corner and states. */
  itemClass?: string | null;
  /** A row's trailing text, a shortcut or a submenu's chevron: the menu note's ink and size. */
  shortcutClass?: string | null;
  /** The check mark before a checked item's label: the menu mark's tint, taking the mark's room. */
  checkClass?: string | null;
  /** The lines between groups of items: the menu separator's line and spacing. */
  separatorClass?: string | null;
};

/**
 * The classes of every part: the title the bar's quiet button, the popup and rows the menu's, so a
 * bar and a `Menu` sitting on it wear one look.
 */
/** An application menu item that can name a keymap command instead of writing a shortcut. */
export type MenubarMenuItem =
  | { type: "separator" }
  | (Omit<Exclude<ApplicationMenuItem, { type: "separator" }>, "submenu"> & {
      /** Undefined on an action item, so `type: "separator"` tells the two apart. */
      type?: undefined;
      /** The command whose first keymap keystroke provides `shortcut` when no explicit `shortcut` is given. */
      command?: string;
      /** Its nested items, each resolved the same way. */
      submenu?: readonly (MenubarMenuItem | null | undefined | false)[];
    });

function resolveMenubarItem(
  item: MenubarMenuItem | null | undefined | false,
): ApplicationMenuItem | null | undefined | false {
  if (item == null || item === false) return item;
  if (item.type === "separator") return item;
  const { command, submenu, type: _type, ...rest } = item;
  const shortcut =
    rest.shortcut ?? (command !== undefined ? keymap.keystrokesFor(command)[0] : undefined);
  return {
    ...rest,
    ...(shortcut !== undefined ? { shortcut } : null),
    ...(submenu ? { submenu: submenu.map(resolveMenubarItem) } : null),
  };
}

/**
 * Resolves a `Menubar` application menu before `Menu.setApplicationMenu` takes it: an item with
 * `command` and no `shortcut` gets the first keystroke from `keymap.keystrokesFor(command)` (the
 * platform form the system menu reads), at every nesting level. An unbound command stays without a
 * shortcut; an explicit `shortcut` wins.
 */
export function menubarItems(
  items: readonly (MenubarMenuItem | null | undefined | false)[],
): (ApplicationMenuItem | null | undefined | false)[] {
  return items.map(resolveMenubarItem);
}

function menubarLook(): {
  barClass: string;
  titleClass: string;
  popupClass: string;
  itemClass: string;
  shortcutClass: string;
  checkClass: string;
  separatorClass: string;
} {
  const title = buttonLook("ghost", { size: "md", expanded: true });
  const popup = menuPopup();
  const item = menuItemLook();
  const note = menuItemNote();
  const separator = menuSeparator();
  // The mark's room: `Menu`'s mark and the row gap after it, where a checkable row's label starts.
  const mark = menuItemSize.icon + Number(item.style.gap ?? 0);
  return {
    barClass: `flex-row items-center gap-[${metrics.control.gap}px]`,
    titleClass: joinClass(
      joinClass("flex-row items-center justify-center", boxClasses(title.style)),
      title.class,
    ),
    popupClass: joinClass(lookClasses(popup.popupStyle).class, boxClasses(popup.popupStyle)),
    itemClass: joinClass(joinClass("flex-row items-center", boxClasses(item.style)), item.class),
    shortcutClass: joinClass(note.class, boxClasses(note.style)),
    checkClass: joinClass(
      joinClass(lookClasses({ color: colors.primaryInk }).class, currentRowInk("color")),
      [`w-[${mark}px]`, `text-[${menuItemSize.font}px]`].join(" "),
    ),
    separatorClass: joinClass(separator.class, boxClasses(separator.rest ?? {})),
  };
}

/** A look's box: the style fields that have to travel as classes. */
interface BoxStyle {
  minHeight?: unknown;
  minWidth?: unknown;
  height?: unknown;
  padding?: unknown;
  paddingHorizontal?: unknown;
  paddingVertical?: unknown;
  gap?: unknown;
  fontSize?: unknown;
  marginHorizontal?: unknown;
  marginTop?: unknown;
  marginBottom?: unknown;
}

/** A look's box as classes: the height, width, padding, gap, margins and type `lookClasses` keeps in style because a class could not say them. */
function boxClasses(style: BoxStyle): string {
  const unit = (value: unknown) => (typeof value === "number" ? `[${value}px]` : null);
  const minHeight = unit(style.minHeight);
  const minWidth = unit(style.minWidth);
  const height = unit(style.height);
  const padding = unit(style.padding);
  const paddingHorizontal = unit(style.paddingHorizontal);
  const paddingVertical = unit(style.paddingVertical);
  const gap = unit(style.gap);
  const fontSize = unit(style.fontSize);
  const marginHorizontal = unit(style.marginHorizontal);
  const marginTop = unit(style.marginTop);
  const marginBottom = unit(style.marginBottom);
  return [
    minHeight && `min-h-${minHeight}`,
    minWidth && `min-w-${minWidth}`,
    height && `h-${height}`,
    padding && `p-${padding}`,
    paddingHorizontal && `px-${paddingHorizontal}`,
    paddingVertical && `py-${paddingVertical}`,
    gap && `gap-${gap}`,
    fontSize && `text-${fontSize}`,
    marginHorizontal && `mx-${marginHorizontal}`,
    marginTop && `mt-${marginTop}`,
    marginBottom && `mb-${marginBottom}`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The application menu as a bar of titles in the app's title bar, on Windows and Linux: the menus
 * `Menu.setApplicationMenu` sets, drawn with `Menu`'s look; a title opens theirs. On macOS, whose
 * menu bar is the system's, and off the desktops it draws nothing, so one app shows its menus
 * where each platform has them.
 */
export function Menubar(props: MenubarProps) {
  const [, rest] = split(props, [
    "titleClass",
    "popupClass",
    "itemClass",
    "shortcutClass",
    "checkClass",
    "separatorClass",
    "class",
  ]);
  const look = () => menubarLook();
  return (
    <BaseMenubar
      {...rest}
      class={joinClass(look().barClass, props.class)}
      titleClass={joinClass(look().titleClass, props.titleClass)}
      popupClass={joinClass(look().popupClass, props.popupClass)}
      itemClass={joinClass(look().itemClass, props.itemClass)}
      shortcutClass={joinClass(look().shortcutClass, props.shortcutClass)}
      checkClass={joinClass(look().checkClass, props.checkClass)}
      separatorClass={joinClass(look().separatorClass, props.separatorClass)}
    />
  );
}
