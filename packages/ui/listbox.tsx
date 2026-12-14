// A listbox: rows the user picks one of (or several of), moved through with the keys. The rows are
// the library's `Item`s; the list is the single tab stop and owns the keyboard.

import type { JSX, TextProps, TextStyle, ViewProps, ViewRef, ViewStyle } from "nsh";
import { cleanup, context, effect, keymap, signal, split, Text, View, type Signal } from "nsh";

import { colors, control, font, stroke } from "../theme";
import { Item, type ItemProps } from "./item";
import { disabledClass, focusRingClass, pressedClass } from "./lib/feedback";
import { selectionHaptic } from "./lib/haptics";
import { Check, Icon } from "./lib/icons";
import { joinClass, lookClasses, stateProps, weightClass } from "./lib/look";
import { motionClass } from "./lib/motion";
import { density } from "./lib/sizes";
import {
  createControllable,
  createItemRegistry,
  type ChangeDetails,
  type ChangeReport,
  type ItemRegistry,
  type RegisteredItem,
} from "./lib/state";
import { read } from "./lib/utils";

/** Why the list's value changed: a press on a row, or a key of the list's. */
export type ListboxChangeReason = "itemPress" | "keyboard";

/** The way a list's rows run, and the arrows that walk them: a column (up and down) or a row (left
 * and right). */
export type ListboxOrientation = "vertical" | "horizontal";

/** A row as the list records it: its `value`, and whether it takes presses. */
type ListboxEntry = RegisteredItem;

/** What a row reads from its list. */
interface ListboxValue {
  /** The rows, in the order the app wrote them. */
  readonly items: ItemRegistry<ListboxEntry>;
  /** The list's `disabled`: its rows take no presses and its keys are off. */
  readonly disabled: () => boolean;
  /** The chosen values. */
  readonly chosen: () => string[];
  /** The row of `value` was pressed: choose it, or toggle it in a `multiple` list. */
  readonly press: (value: string, details: ChangeReport<ListboxChangeReason>) => void;
  /** The row the keys are on while the list has them, `null` otherwise. */
  readonly highlighted: () => string | null;
}

const ListboxContext = context<ListboxValue | null>(null);

/**
 * A list of rows to choose from. It is one tab stop — the list itself takes the keys, and the row
 * under them is the highlight (`control("list")`'s fill) rather than the focus — and the arrows walk
 * its rows, Home and End the ends, Space and Return the row under them. A press on a row hands the
 * list back the focus, so the keys keep working.
 *
 * Each row is a `ListboxItem` with its `value`, its title an `ItemTitle`; a `multiple` list toggles
 * the row in a list of values. Section the rows with `ListboxGroup`, its name a `ListboxGroupLabel`,
 * and divide the sections with `ListboxSeparator`.
 */
export type ListboxProps = Omit<ViewProps, "children" | "role"> & {
  /** The chosen row's `value` (controlled), or `null` for none; a `multiple` list's values (`[]` for
   * none). Leave it out and the list keeps the value, from `defaultValue`. */
  value?: string | string[] | null;
  /** The row chosen at first, while `value` is not set. */
  defaultValue?: string | string[] | null;
  /** The chosen value changed: the new value (a row's `value`, or a `multiple` list's values), and
   * `details`. */
  onValueChange?: (
    value: string | string[] | null,
    details: ChangeDetails<ListboxChangeReason>,
  ) => void;
  /** A press or a key toggles the row in the value, rather than choosing it alone.
   * @default false
   */
  multiple?: boolean;
  /** The rows in a column, walked with the up and down arrows (default), or in a row, walked with
   * the left and right ones.
   * @default "vertical"
   */
  orientation?: ListboxOrientation;
  children?: JSX.Element;
};

/** A listbox: `ListboxItem` rows, in `ListboxGroup` sections. */
export function Listbox(props: ListboxProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "multiple",
    "orientation",
    "disabled",
    "children",
    "ref",
    "class",
    "classList",
    "style",
    "onFocusIn",
    "onFocusOut",
  ]);
  const state = createControllable<string | string[] | null, ListboxChangeReason>({
    get value() {
      return own.value;
    },
    defaultValue: own.defaultValue ?? null,
    get onValueChange() {
      return (next: string | string[] | null, details: ChangeDetails<ListboxChangeReason>) =>
        own.onValueChange?.(next, details);
    },
  });
  const items = createItemRegistry<ListboxEntry>();
  const root = signal<ViewRef | undefined>(undefined);
  // Where the keys are, and whether they are the list's: the list keeps the focus, so a pressed row
  // hands it back rather than keeping it.
  const highlight = signal<string | null>(null);
  const focusWithin = signal(false);
  const disabled = () => !!own.disabled;
  const multiple = () => !!own.multiple;
  const vertical = () => (own.orientation ?? "vertical") === "vertical";
  /** The values the list holds, as a list. */
  const chosen = (): string[] => {
    const value = state.value();
    return Array.isArray(value) ? value : value === null ? [] : [value];
  };
  /** The rows the keys walk: the enabled ones, in the order the app wrote them. */
  const rows = () => items.items().filter((entry) => !entry.disabled);
  /**
   * Where the keys are: the highlighted row while it is one of them, else the chosen one, else the
   * first. Resolved wherever it is read, so a row added, disabled or removed needs no bookkeeping.
   */
  const start = (): string | null => {
    const list = rows();
    const at = highlight();
    if (at !== null && list.some((entry) => entry.value === at)) return at;
    return list.find((entry) => chosen().includes(entry.value))?.value ?? list[0]?.value ?? null;
  };
  const choose = (value: string, details: ChangeReport<ListboxChangeReason>) => {
    if (disabled()) return;
    let next: string | string[];
    if (multiple()) {
      const values = chosen();
      next = values.includes(value) ? values.filter((one) => one !== value) : [...values, value];
    } else {
      // Pressing the chosen row again changes nothing, and reports nothing.
      if (chosen()[0] === value) return;
      next = value;
    }
    selectionHaptic();
    state.setValue(next, details);
  };
  const press = (value: string, details: ChangeReport<ListboxChangeReason>) => {
    choose(value, details);
    // The press took the focus from the list; the keys are the list's, so it takes it back.
    root()?.focus();
  };
  const move = (step: number) => {
    const list = rows();
    if (list.length === 0) return;
    const at = list.findIndex((entry) => entry.value === start());
    highlight.set(list[Math.min(Math.max(at + step, 0), list.length - 1)]!.value);
  };
  const jump = (edge: "first" | "last") => {
    const list = rows();
    if (list.length === 0) return;
    highlight.set(list[edge === "first" ? 0 : list.length - 1]!.value);
  };
  const activate = () => {
    const value = start();
    if (value !== null) choose(value, { reason: "keyboard" });
  };
  // The list's keys, bound while the focus is in it. A `forFocus` binding is not scoped to the view
  // that made it, so a list that kept it would take a neighbour's arrows: it is unbound the moment
  // the focus leaves.
  effect(() => {
    if (disabled() || !focusWithin()) return;
    const bindings: { [keystroke: string]: () => void } = {
      home: () => jump("first"),
      end: () => jump("last"),
      space: activate,
      enter: activate,
    };
    if (vertical()) {
      bindings.up = () => move(-1);
      bindings.down = () => move(1);
    } else {
      bindings.left = () => move(-1);
      bindings.right = () => move(1);
    }
    return keymap.bind(bindings, { forFocus: true });
  });
  const look = () => listLook(own.orientation ?? "vertical");
  return (
    <ListboxContext.Provider
      value={{
        items,
        disabled,
        chosen,
        press,
        highlighted: () => (focusWithin() ? start() : null),
      }}
    >
      <View
        {...rest}
        role="listbox"
        focusable={!disabled()}
        ref={(view) => {
          root.set(view ?? undefined);
          if (typeof own.ref === "function") own.ref(view);
        }}
        onFocusIn={() => {
          focusWithin.set(true);
          own.onFocusIn?.();
        }}
        onFocusOut={() => {
          focusWithin.set(false);
          own.onFocusOut?.();
        }}
        class={joinClass(
          `${look().class} ${focusRingClass("focus-visible")} ${disabledClass()}`,
          props.class,
        )}
        classList={props.classList}
        style={[look().rest, props.style ?? null]}
      >
        {props.children}
      </View>
    </ListboxContext.Provider>
  );
}

/** One row of a listbox: an `Item` that says its `value`, and whether it is chosen. The presses, the
 * wash under a pointer and the keys' highlight are the list's. */
export type ListboxItemProps = Omit<ItemProps, "selected"> & {
  /** The row's value: what the list's `value` holds while the row is chosen. */
  value: string;
  /** The row's words, when it draws none a reader would say: its name to a screen reader, and the
   * title the list records for it. */
  textValue?: string;
};

/** A row: an `ItemTitle` for its label, an `ItemDescription` under it, a `ListboxItemIndicator` for
 * the check a chosen row wears. */
export function ListboxItem(props: ListboxItemProps) {
  const [, rest] = split(props, [
    "value",
    "textValue",
    "selectable",
    "web",
    "class",
    "classList",
    "style",
    "onPress",
  ]);
  const owner = ListboxContext();
  if (!owner) throw new Error("Listbox parts must be used within <Listbox>");
  const value = props.value;
  const title = props.textValue ?? value;
  // Registered here, in the order the app writes the rows (effects run in another order); the
  // effect below keeps the row's `disabled` current.
  owner.items.register({ value, title, disabled: props.disabled });
  cleanup(() => owner.items.unregister(value));
  effect(() => owner.items.register({ value, title, disabled: !!props.disabled }));
  const disabled = () => !!read(props.disabled) || owner.disabled();
  const chosen = () => owner.chosen().includes(value);
  return (
    <Item
      {...rest}
      disabled={disabled()}
      role="option"
      accessibilityLabel={props.accessibilityLabel ?? props.textValue}
      // A `div[role="option"]` rather than the `Item`'s `li`: the list is a `div` too, and an `li`
      // outside a list is not markup.
      web={{ element: undefined, ...props.web }}
      accessibilityState={{ selected: chosen(), disabled: disabled() }}
      selectable={props.selectable ?? false}
      class={joinClass(rowClass(owner.highlighted() === value), props.class)}
      classList={props.classList}
      style={props.style ?? null}
      onPress={() => {
        if (disabled()) return;
        owner.press(value, { reason: "itemPress" });
      }}
    >
      {props.children}
    </Item>
  );
}

/** The check a chosen row wears (the library's own, in the primary's ink). Put it where the row's
 * gesture ends — an `ItemActions`, or an `ItemMedia` before the words — and it follows the row. */
export type ListboxItemIndicatorProps = ViewProps;

/** The check of a chosen `ListboxItem`. */
export function ListboxItemIndicator(props: ListboxItemIndicatorProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  return (
    <View
      {...stateProps({}, { decorative: true })}
      {...rest}
      class={joinClass("group-selected:opacity-100 opacity-0", props.class)}
      classList={props.classList}
      style={[indicatorStyle(), props.style ?? null]}
    >
      <Icon icon={Check} size={14} tint={colors.primary} />
    </View>
  );
}

/** A section of a list's rows, named by a `ListboxGroupLabel`. */
export type ListboxGroupProps = ViewProps;

const ListboxGroupContext = context<{ readonly label: Signal<string> } | null>(null);

/** A section of a listbox: its rows, under its name. */
export function ListboxGroup(props: ListboxGroupProps) {
  const label = signal("");
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const look = groupLook();
  return (
    <ListboxGroupContext.Provider value={{ label }}>
      <View
        {...rest}
        role="group"
        accessibilityLabel={label() === "" ? undefined : label()}
        class={joinClass(look.class, props.class)}
        classList={props.classList}
        style={[look.rest, props.style ?? null]}
      >
        {props.children}
      </View>
    </ListboxGroupContext.Provider>
  );
}

/** A section's name: drawn above its rows, and registered with the section as its name. */
export type ListboxGroupLabelProps = Omit<TextProps, "children"> & {
  /** The section's name, a string: it is drawn, and it names the section to a screen reader. */
  children?: string;
};

/** The name of a `ListboxGroup`. */
export function ListboxGroupLabel(props: ListboxGroupLabelProps) {
  const group = ListboxGroupContext();
  if (!group) throw new Error("ListboxGroupLabel must be used within <ListboxGroup>");
  const name = props.children ?? "";
  effect(() => group.label.set(name));
  const [, rest] = split(props, ["class", "style"]);
  return (
    <Text
      {...rest}
      class={joinClass(labelClass(), props.class)}
      style={[labelStyle(), props.style ?? null]}
    >
      {name}
    </Text>
  );
}

/** A line between a list's sections. */
export type ListboxSeparatorProps = ViewProps;

/** A divider between a list's rows or sections. */
export function ListboxSeparator(props: ListboxSeparatorProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  const look = separatorLook();
  return (
    <View
      {...stateProps({}, { decorative: true })}
      {...rest}
      class={joinClass(look.class, props.class)}
      classList={props.classList}
      style={[look.rest, props.style ?? null]}
    />
  );
}

// Private helpers

/** The list's frame: a column (a row when its keys run left and right), `density.gap` apart. */
function listLook(orientation: ListboxOrientation) {
  return lookClasses({
    flexDirection: orientation === "horizontal" ? "row" : "column",
    gap: density.gap,
    width: "100%",
  });
}

/** A section's frame: its name and its rows, `density.gap` apart. */
function groupLook() {
  return lookClasses({
    flexDirection: "column",
    gap: density.gap,
    width: "100%",
  });
}

/**
 * A row's classes: the list's wash under a pointer and under a press, the same list's fill and edge
 * while the keys are on it, and what a disabled row keeps. The highlight is drawn directly: the row
 * under the keys is not the focused one (the list keeps the focus), so no `focus:` variant can say
 * it, and `selected:` is the chosen row's.
 */
function rowClass(highlighted: boolean): string {
  const edge = control("list").edgeClass;
  return `group ${motionClass("colors")} ${control("list").hoverClass} ${pressedClass()} ${disabledClass()}${
    highlighted ? ` ${control("list").fillClass}${edge ? ` ${edge}` : ""}` : ""
  }`;
}

/** A section's name: quiet, in the title's weight, inset as the rows are. */
function labelClass(): string {
  return `text-muted-foreground ${weightClass(font.weight("title"))}`;
}

function labelStyle(): TextStyle {
  return {
    fontSize: font.size("detail"),
    paddingHorizontal: density.pad,
    paddingTop: 8,
    paddingBottom: 4,
  };
}

/** A divider's look: the theme's hairline, 4 points above and below. */
function separatorLook() {
  return lookClasses({
    flexShrink: 0,
    width: "100%",
    height: stroke.hairline,
    backgroundColor: colors.line,
    marginVertical: 4,
  });
}

/** The check's box: a square the icon centers in, as the list's own rows have. */
function indicatorStyle(): ViewStyle {
  return { width: 16, alignItems: "center" };
}
