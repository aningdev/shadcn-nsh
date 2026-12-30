// Actions for what was right-clicked or long-pressed.

import type { JSX, StyleProp, ViewProps, ViewStyle } from "nsh";
import { computed, context, split, View } from "nsh";
import {
  ContextMenu as BaseContextMenu,
  type ContextMenuProps as BaseContextMenuProps,
  type OpenChangeReason,
} from "nsh/base";
import { t } from "nsh/i18n";

import { feedback } from "../theme";
import { joinClass } from "./lib/look";
import {
  type MenuPresentation,
  menuPresentsPopup,
  PopupChildren,
  type PopupHeaderSlot,
  type PopupPositioning,
  sheetGrabber,
} from "./lib/popup";
import {
  baseChange,
  type ChangeDetails,
  createOpenState,
  createReactiveSlot,
  createSlot,
  inputSource,
  type OpenState,
  type Slot,
} from "./lib/state";
import { AsText } from "./lib/utils";
import { MenuActionContext, MenuHeaderContext, menuPopup } from "./menu";

/** Why a context menu closed (`onOpenChange`'s `details.reason`): `nsh/base`'s `OpenChangeReason`, under this part's name. */
export type ContextMenuOpenChangeReason = OpenChangeReason;

/** The root: it owns whether the menu is open, and the trigger slot. */
export type ContextMenuProps = {
  open?: boolean | null;
  defaultOpen?: boolean;
  disabled?: boolean;
  children?: JSX.Element;
  onOpenChange?: (open: boolean, details: ChangeDetails<ContextMenuOpenChangeReason>) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
};

/** The popup: `nsh/base`'s ContextMenu, showing the shared menu look (`menuPopup`) 4 points from the pointer unless set. */
export type ContextMenuContentProps = Omit<
  BaseContextMenuProps,
  | "trigger"
  | "open"
  | "disabled"
  | "onOpenChange"
  | "onOpen"
  | "onClose"
  | "onCancel"
  | "children"
  | "offset"
  | "margin"
  | "header"
  | "onSelect"
> &
  Pick<PopupPositioning, "sideOffset" | "collisionPadding"> & {
    /** How the list presents itself: `"auto"`, `"popover"` or `"sheet"`; on the desktops a sheet
     * shows the top band and the grabber. A change while open applies at the next opening. */
    presentation?: MenuPresentation;
    /** Show the grabber at the top of a sheet (default on the desktop sheet; ignored by a popup). */
    grabber?: boolean;
    /** The grabber's classes, over the theme's sheet look. */
    grabberClass?: string | null;
    /** The grabber's inline style, over the theme's sheet look. */
    grabberStyle?: StyleProp<ViewStyle>;
    /** Decoration inside the grabber, above the scrolling rows. */
    grabberContent?: JSX.Element;
    /** What screen readers call the grabber (default `ui.sheet.grabber`). */
    grabberAccessibilityLabel?: string | null;
    /** A row the user chose, from the `items` it was given: its id; `details` says how
     * (`reason: "none"`: `nsh/base` carries no reason for a choice). */
    onSelect?: (id: string, details: ChangeDetails) => void;
    /** A row the user pressed, reported by the `value` it carries: one handler for the menu of rows. */
    onAction?: (value: string, details: ChangeDetails) => void;
    children?: JSX.Element;
  };

/** The area that opens the menu, at the pointer (a secondary click or a long press) or from the
 * keyboard: focus it and press Shift+F10 or the Context Menu key (`nsh/base`'s trigger), and a
 * menu that closes returns focus to it. It renders a focusable, accessible trigger (`role`
 * defaults to `"button"`, `focusable` and `accessible` to `true`) with the theme's focus ring;
 * pass `role`, `focusable`, `accessible` or `focusVisibleStyle` to override those. */
export type ContextMenuTriggerProps = Omit<ViewProps, "children"> & {
  children?: JSX.Element;
};

/** Composition root: a menu opened at the pointer. */
export function ContextMenu(props: ContextMenuProps) {
  const state = createOpenState<OpenChangeReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
  });
  const triggerSlot = createSlot<JSX.Element>();
  return (
    <ContextMenuContext.Provider
      value={{
        ...state,
        trigger: triggerSlot,
        get disabled() {
          return props.disabled;
        },
        get onOpen() {
          return props.onOpen;
        },
        get onClose() {
          return props.onClose;
        },
        get onCancel() {
          return props.onCancel;
        },
      }}
    >
      {props.children}
    </ContextMenuContext.Provider>
  );
}

/** The area that opens the menu: one accessible, focusable `View` (a button by default) around
 * its children, with the theme's focus ring on the trigger `nsh/base` focuses. */
export function ContextMenuTrigger(props: ContextMenuTriggerProps) {
  const ctx = useContextMenu();
  // The trigger is an element, as an app hands one to `nsh/base` (`trigger={<View …>}`, the shape
  // upstream's demos use): read once, here, and handed as it is — one host the keyboard can focus
  // and the menu can return to — and placed by the menu without building it again on every
  // layout. A region's own children stay live through their getters; the region itself is one
  // element, and its children are computed once for the text host and the element case.
  const kids = computed(() => props.children);
  const [, rest] = split(props, [
    "children",
    "class",
    "classList",
    "style",
    "role",
    "accessible",
    "focusable",
    "focusVisibleStyle",
    "accessibilityState",
  ]);
  ctx.trigger.set(
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={props.style}
      accessible={props.accessible ?? true}
      focusable={props.focusable ?? true}
      role={props.role ?? "button"}
      accessibilityState={{ expanded: ctx.open(), hasPopup: true, ...props.accessibilityState }}
      focusVisibleStyle={[feedback.focusRing(), props.focusVisibleStyle ?? null]}
    >
      <AsText>{kids() ?? <View />}</AsText>
    </View>,
  );
  // No layout node: a zero-size view would still take a flex `gap` in a row of triggers.
  return null;
}

/** The popup surface, reusing the menu look. */
export function ContextMenuContent(props: ContextMenuContentProps) {
  const ctx = useContextMenu();
  const header: PopupHeaderSlot = createReactiveSlot();
  const [, rest] = split(props, [
    "children",
    "class",
    "popupStyle",
    "backdropStyle",
    "popupStartingStyle",
    "sideOffset",
    "collisionPadding",
    "onSelect",
    "onAction",
  ]);
  const chrome = menuPopup({
    get presentation() {
      return props.presentation;
    },
  });
  return (
    <BaseContextMenu
      {...rest}
      open={ctx.open()}
      disabled={ctx.disabled}
      trigger={ctx.trigger.get() ?? <View />}
      offset={props.sideOffset ?? 4}
      margin={props.collisionPadding}
      onOpenChange={({ open, reason }) => ctx.setOpen(open, { reason, source: inputSource() })}
      onSelect={({ id }) => props.onSelect?.(id, baseChange())}
      onOpen={ctx.onOpen}
      onClose={ctx.onClose}
      onCancel={ctx.onCancel}
      header={header.get()?.()}
      popupClass={joinClass(props.popupClass, props.class)}
      popupStyle={[chrome.popupStyle, props.popupStyle ?? null]}
      popupMacos={props.popupMacos ?? chrome.popupMacos}
      popupWindows={props.popupWindows ?? chrome.popupWindows}
      backdropStyle={[chrome.backdropStyle, props.backdropStyle ?? null]}
      popupStartingStyle={
        props.popupStartingStyle !== undefined
          ? props.popupStartingStyle
          : chrome.popupStartingStyle
      }
      closeOnPressOutside={props.closeOnPressOutside ?? true}
      grabber={props.grabber ?? !menuPresentsPopup(props.presentation)}
      grabberStyle={props.grabberStyle ?? sheetGrabber()}
      grabberAccessibilityLabel={props.grabberAccessibilityLabel ?? t("ui.sheet.grabber")}
    >
      <MenuActionContext.Provider
        // Read where a row is pressed, not where the menu was written.
        value={(value, details) => props.onAction?.(value, details)}
      >
        <MenuHeaderContext.Provider value={header}>
          <PopupChildren open={ctx.open()}>{props.children}</PopupChildren>
        </MenuHeaderContext.Provider>
      </MenuActionContext.Provider>
    </BaseContextMenu>
  );
}

/**
 * A context menu's rows, its groups, its submenus and its notes are the menu's own: `menu.tsx`
 * draws them, so a row of a context menu wears what a row of a menu wears.
 */
export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuGroupLabel as ContextMenuGroupLabel,
  MenuHeader as ContextMenuHeader,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
  MenuSubContent as ContextMenuSubContent,
  MenuSubTrigger as ContextMenuSubTrigger,
  type MenuCheckboxItemProps as ContextMenuCheckboxItemProps,
  type MenuGroupProps as ContextMenuGroupProps,
  type MenuItemProps as ContextMenuItemProps,
  type MenuGroupLabelProps as ContextMenuGroupLabelProps,
  type MenuHeaderProps as ContextMenuHeaderProps,
  type MenuRadioGroupProps as ContextMenuRadioGroupProps,
  type MenuRadioItemProps as ContextMenuRadioItemProps,
  type MenuSeparatorProps as ContextMenuSeparatorProps,
  type MenuShortcutProps as ContextMenuShortcutProps,
  type MenuSubContentProps as ContextMenuSubContentProps,
  type MenuSubProps as ContextMenuSubProps,
  type MenuSubTriggerProps as ContextMenuSubTriggerProps,
} from "./menu";

// Private helpers

type ContextMenuContextValue = OpenState<OpenChangeReason> & {
  trigger: Slot<JSX.Element>;
  disabled?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
};

const ContextMenuContext = context<ContextMenuContextValue | null>(null);

function useContextMenu() {
  const ctx = ContextMenuContext();
  if (!ctx) throw new Error("ContextMenu parts must be used within <ContextMenu>");
  return ctx;
}
