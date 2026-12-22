// A listbox: rows the user picks one of (or several of), moved through with the keys. The rows are
// the library's `Item`s; the list is the single tab stop and owns the keyboard.

import type { JSX, TextProps, TextStyle, ViewProps, ViewRef, ViewStyle } from "nsh";
import {
  cleanup,
  context,
  effect,
  inputModality,
  signal,
  split,
  Text,
  View,
  type Signal,
} from "nsh";

import { colors, control, feedback, font, stroke } from "../theme";
import {
  Item,
  ItemEnterContext,
  type ItemProps,
  itemBeforeContent,
  itemMediaCoversLeading,
  listDrawn,
  registerLeadingMediaWidth,
} from "./item";
import { createCollection, type CollectionKeyDetails } from "./lib/collection";
import { disabledClass, focusRingClass, pressedClass } from "./lib/feedback";
import { selectionHaptic } from "./lib/haptics";
import { Check, Icon } from "./lib/icons";
import { joinClass, lookClasses, stateProps, weightClass } from "./lib/look";
import { motionClass } from "./lib/motion";
import { createReorder, ReorderContext, ReorderKeyContext, type ReorderEvent } from "./lib/reorder";
import { ItemInsetProvider, itemSeparatorEnd, itemSeparatorInset } from "./lib/rows";
import { createSelection, type SelectionModel } from "./lib/selection";
import { density } from "./lib/sizes";
import {
  createControllable,
  type ChangeDetails,
  inputSource,
  type ChangeReport,
  type ItemRegistry,
  type RegisteredItem,
} from "./lib/state";
import { read } from "./lib/utils";
import { createSwipeGroup, SwipeGroupProvider } from "./swipe-actions";

/**
 * Why the list's value changed: `"itemPress"` for a press on a row or Space/Return choosing one
 * (Shift included), and `"listNavigation"` for a row chosen as an automatic list's keys or
 * typeahead move to it, a Shift range extended with the keys, or Ctrl/Cmd+A selecting all
 * (`vercel-labs/ui`'s `"item-press"` and `"list-navigation"`).
 */
export type ListboxChangeReason = "itemPress" | "listNavigation";

/** The way a list's rows run, and the arrows that walk them: a column (up and down) or a row (left
 * and right). */
export type ListboxOrientation = "vertical" | "horizontal";

/** Whether moving the keys' highlight with the arrows, Home or End only moves it (`"manual"`,
 * the default) or chooses the row it lands on (`"automatic"`, a source list). */
export type ListboxActivation = "automatic" | "manual";

/**
 * A list of rows to choose from. It is one tab stop — the list itself takes the keys, and the row
 * under them is the transient highlight (`control("list")`'s highlight fill) rather than the focus — and the arrows walk
 * its rows, Home and End the ends, Page Up and Page Down ten rows, Space and Return the row under
 * them, and typing jumps to a row whose title starts with what was typed. With
 * `activation="automatic"` a single-select list also chooses the row its keys or typeahead move to.
 * A press on a row hands the list back the focus, so the keys keep working. In a `multiple` list,
 * Shift extends a range from the anchor row and Ctrl/Cmd+A selects every enabled row.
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
  /** A press or a key toggles the row in the value, rather than choosing it alone; Shift extends
   * a range from the anchor, and Ctrl/Cmd+A toggles every enabled row.
   * @default false
   */
  multiple?: boolean;
  /** Pressing the chosen row of a single-select list clears it to `null`.
   * @default false
   */
  deselectable?: boolean;
  /** The list takes focus and the keys move its highlight, but presses and keys never change the
   * value.
   * @default false
   */
  readOnly?: boolean;
  /** The arrows wrap past the ends. Shift ranges never wrap.
   * @default true
   */
  loop?: boolean;
  /** The rows in a column, walked with the up and down arrows (default), or in a row, walked with
   * the left and right ones.
   * @default "vertical"
   */
  orientation?: ListboxOrientation;
  /** Whether moving the keys' highlight with the arrows, Home or End chooses the row it lands on
   * (`"automatic"`, a single-select source list) or only moves it (`"manual"`, Space or Return
   * chooses). A `multiple` list is always manual.
   * @default "manual"
   */
  activation?: ListboxActivation;
  /** A row was dragged or moved to a new place: the app writes its list with `move(list, from,
   * to)`. `to` is the index after the row is taken out of the list. Giving it makes the rows
   * reorderable by drag, Alt+Up/Down, and the move accessibility actions. */
  onReorder?: (event: ReorderEvent) => void;
  children?: JSX.Element;
};

/** A listbox: `ListboxItem` rows, in `ListboxGroup` sections. */
export function Listbox(props: ListboxProps) {
  const drawn = listDrawn();
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "multiple",
    "deselectable",
    "readOnly",
    "loop",
    "orientation",
    "activation",
    "onReorder",
    "disabled",
    "children",
    "ref",
    "class",
    "classList",
    "style",
    "onFocusIn",
    "onFocusOut",
    "onKeyDown",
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
  const swipeGroup = createSwipeGroup();
  const root = signal<ViewRef | undefined>(undefined);
  const orientation = () => own.orientation ?? "vertical";
  const disabled = () => !!own.disabled;
  const reorder = createReorder({
    disabled,
    orientation,
    onReorder: () => own.onReorder,
  });
  const multiple = () => !!own.multiple;
  const deselectable = () => !!own.deselectable;
  const readOnly = () => !!own.readOnly;
  let selection: SelectionModel<ListboxChangeReason>;
  const collection = createCollection<ListboxEntry>({
    disabled,
    multiple,
    loop: () => own.loop ?? true,
    orientation: orientation,
    activation: () => own.activation ?? "manual",
    order: () => (reorder.active() ? reorder.orderKeys() : undefined),
    selected: () => selection.keys(),
    onActivate: (value, { extend }) => {
      if (readOnly()) return;
      if (!multiple()) {
        if (deselectable() && selection.keys().includes(value)) {
          selection.toggle(value, { reason: "itemPress", source: "keyboard" });
        } else {
          selection.choose(value, { reason: "itemPress", source: "keyboard" });
        }
        return;
      }
      if (extend)
        selection.extend(value, { additive: true, reason: "itemPress", source: "keyboard" });
      else selection.toggle(value, { reason: "itemPress", source: "keyboard" });
    },
    onNavigate: (value) => {
      if (readOnly()) return;
      selection.choose(value, { reason: "listNavigation", source: "keyboard" });
    },
    onExtend: (value, { from }: CollectionKeyDetails) => {
      if (readOnly()) return;
      selection.extend(value, {
        from,
        additive: true,
        reason: "listNavigation",
        source: "keyboard",
      });
    },
    onSelectAll: () => {
      if (readOnly()) return;
      selection.toggleAll({ reason: "listNavigation", source: "keyboard" });
    },
  });
  selection = createSelection<ListboxChangeReason>({
    value: () => state.value(),
    multiple,
    order: () => collection.ordered().map((entry) => entry.value),
    selectable: (value) =>
      !collection.items.items().some((entry) => entry.value === value && entry.disabled),
    set: (next, details) => {
      selectionHaptic();
      state.setValue(next, details);
      // `createControllable` reports whether its own value was written; a controlled list still
      // accepted the gesture, so the selection model keeps its anchor either way.
      return true;
    },
  });
  const press = (
    value: string,
    details: ChangeReport<ListboxChangeReason> & { extend?: boolean },
  ) => {
    if (disabled()) return;
    if (!readOnly()) {
      if (multiple()) {
        if (details.extend)
          selection.extend(value, {
            additive: true,
            reason: details.reason,
            source: details.source,
          });
        else selection.toggle(value, { reason: details.reason, source: details.source });
      } else if (deselectable() && selection.keys().includes(value)) {
        selection.toggle(value, { reason: details.reason, source: details.source });
      } else {
        selection.choose(value, { reason: details.reason, source: details.source });
      }
    }
    // The keys go on from the pressed row, not from where they last were; the press took the
    // focus from the list, and the keys are the list's, so it takes it back.
    collection.highlight(value);
    root()?.focus();
  };
  const look = () => listLook(orientation());
  return (
    <ReorderContext.Provider value={reorder}>
      <ListboxContext.Provider
        value={{
          items: collection.items,
          disabled,
          chosen: selection.keys,
          press,
          // The keys' highlight shows only while the keys drive the list (what `focus-visible:`
          // follows): a press moves it, but draws none.
          highlighted: () => (inputModality() === "pointer" ? null : collection.highlighted()),
        }}
      >
        <SwipeGroupProvider group={swipeGroup}>
          <View
            {...rest}
            role="listbox"
            focusable={!disabled()}
            ref={(view) => {
              root.set(view ?? undefined);
              if (typeof own.ref === "function") own.ref(view);
            }}
            onFocusIn={() => {
              collection.focusIn();
              own.onFocusIn?.();
            }}
            onFocusOut={() => {
              collection.focusOut();
              own.onFocusOut?.();
            }}
            onKeyDown={(event) => {
              const modifiers = event.modifiers;
              if (
                reorder.active() &&
                modifiers.alt &&
                !modifiers.altGraph &&
                !modifiers.control &&
                !modifiers.platform &&
                !modifiers.shift &&
                (event.key === "ArrowUp" || event.key === "ArrowDown")
              ) {
                const value = collection.current();
                if (value !== null && reorder.moveKey(value, event.key === "ArrowUp" ? -1 : 1)) {
                  collection.highlight(value);
                }
              }
              const plain =
                modifiers.altGraph || (!modifiers.control && !modifiers.platform && !modifiers.alt);
              if (!disabled() && plain && event.key.length === 1) {
                collection.typeahead(event.key);
              }
              own.onKeyDown?.(event);
            }}
            class={joinClass(
              // The ring is on the row the keys are on; the list draws it only while it has no row.
              `${look().class} ${collection.current() === null ? focusRingClass("focus-visible") : ""} ${disabledClass()}`,
              props.class,
            )}
            classList={props.classList}
            style={[look().rest, props.style ?? null]}
          >
            <ItemEnterContext.Provider value={drawn}>
              <ItemInsetProvider>{props.children}</ItemInsetProvider>
            </ItemEnterContext.Provider>
          </View>
        </SwipeGroupProvider>
      </ListboxContext.Provider>
    </ReorderContext.Provider>
  );
}

/** One row of a listbox: an `Item` that says its `value`, and whether it is chosen. The presses, the
 * wash under a pointer and the keys' highlight are the list's. */
export type ListboxItemProps = ItemProps & {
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
    <ReorderKeyContext.Provider value={value}>
      <Item
        macos={chosen() ? control("list").selectedRow.platformProps.macos : undefined}
        {...rest}
        disabled={disabled()}
        // The list is the Tab stop; its rows are walked by its keys.
        focusable={false}
        role="option"
        accessibilityLabel={props.accessibilityLabel ?? props.textValue}
        // A `div[role="option"]` rather than the `Item`'s `li`: the list is a `div` too, and an `li`
        // outside a list is not markup.
        web={{ element: undefined, ...props.web }}
        accessibilityState={{
          ...props.accessibilityState,
          selected: chosen(),
          disabled: disabled(),
        }}
        selectable={props.selectable ?? false}
        class={joinClass(rowClass(owner.highlighted() === value, chosen()), props.class)}
        classList={props.classList}
        // The keys' row wears the focus ring, inside it so a scroll or the next row never cuts it.
        style={[
          owner.highlighted() === value ? feedback.focusRing({ inset: true }) : null,
          props.style ?? null,
        ]}
        onPress={(event) => {
          if (disabled()) return;
          // The row's own press first, as a trigger's is: it sees the value before this press.
          props.onPress?.(event);
          owner.press(value, {
            reason: "itemPress",
            source: inputSource(),
            extend: event?.modifiers?.shift ?? false,
          });
        }}
      >
        {props.children}
      </Item>
    </ReorderKeyContext.Provider>
  );
}

/** The check a chosen row wears (the library's own, in the accent ink). Put it where the row's
 * gesture ends — an `ItemActions`, or an `ItemMedia` before the words — and it follows the row. */
export type ListboxItemIndicatorProps = ViewProps;

/** The check of a chosen `ListboxItem`. */
export function ListboxItemIndicator(props: ListboxItemIndicatorProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  if (itemBeforeContent() && !itemMediaCoversLeading()) {
    const unregister = registerLeadingMediaWidth(() => {
      const width = indicatorStyle().width;
      return typeof width === "number" ? width : undefined;
    });
    if (unregister) cleanup(unregister);
  }
  return (
    <View
      {...stateProps({}, { decorative: true })}
      {...rest}
      class={joinClass(
        joinClass("group-selected:opacity-100 opacity-0", motionClass("opacity")),
        props.class,
      )}
      classList={props.classList}
      style={[indicatorStyle(), props.style ?? null]}
    >
      <Icon icon={Check} size={14} tint={colors.primaryInk} />
    </View>
  );
}

/** A section of a list's rows, named by a `ListboxGroupLabel`. */
export type ListboxGroupProps = ViewProps;

/** A section of a listbox: its rows, under its name. */
export function ListboxGroup(props: ListboxGroupProps) {
  const label = signal("");
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  const look = () => groupLook();
  return (
    <ListboxGroupContext.Provider value={{ label }}>
      <View
        {...rest}
        role="group"
        accessibilityLabel={label() || undefined}
        class={joinClass(look().class, props.class)}
        classList={props.classList}
        style={[look().rest, props.style ?? null]}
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

/**
 * A divider between a list's rows or sections. It starts at the leftmost row text in the list,
 * past the row's start padding and any leading media or indicator (plus the row's gap), keeping
 * the row's trailing inset; rows with the same leading align, mixed rows fall back to the
 * smallest inset.
 */
export function ListboxSeparator(props: ListboxSeparatorProps) {
  const [, rest] = split(props, ["class", "classList", "style"]);
  const look = () => separatorLook();
  return (
    <View
      {...stateProps({}, { decorative: true })}
      {...rest}
      class={joinClass(look().class, props.class)}
      classList={props.classList}
      style={[
        look().rest,
        { marginStart: itemSeparatorInset(), marginEnd: itemSeparatorEnd() },
        props.style ?? null,
      ]}
    />
  );
}

// Private helpers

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
  /** The row of `value` was pressed: choose it, toggle it, or extend a Shift range. */
  readonly press: (
    value: string,
    details: ChangeReport<ListboxChangeReason> & { extend?: boolean },
  ) => void;
  /** The row the keys are on while the list has them, `null` otherwise. */
  readonly highlighted: () => string | null;
}

const ListboxContext = context<ListboxValue | null>(null);

const ListboxGroupContext = context<{ readonly label: Signal<string> } | null>(null);

/** The list's frame: a column (a row when its keys run left and right), `density.gap` apart. */
const columnLook = (): ViewStyle => ({
  flexDirection: "column",
  gap: density.gap,
  width: "100%",
});

function listLook(orientation: ListboxOrientation) {
  return lookClasses({
    ...columnLook(),
    flexDirection: orientation === "horizontal" ? "row" : "column",
  });
}

/** A section's frame: its name and its rows, `density.gap` apart. */
function groupLook() {
  return lookClasses(columnLook());
}

/**
 * A row's classes: the list's wash under a pointer and under a press, the selected fill while chosen
 * (`selected:`), the transient highlight fill and edge while the keys are on it, and what a
 * disabled row keeps. The highlight (and the focus ring `ListboxItem` adds) is drawn directly: the
 * row under the keys is not the focused one (the list keeps the focus), so no `focus:` variant can
 * say it. A chosen row keeps its selected fill when highlighted; the highlight only adds its edge.
 */
function rowClass(highlighted: boolean, chosen: boolean): string {
  const row = control("list");
  return [
    "group",
    motionClass("colors"),
    row.hoverClass,
    pressedClass(),
    disabledClass(),
    row.selectedRow.class,
    highlighted && !chosen ? row.fillClass : "",
    highlighted ? row.edgeClass : "",
  ]
    .filter(Boolean)
    .join(" ");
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
    alignSelf: "stretch",
    height: stroke.hairline,
    backgroundColor: colors.line,
    marginVertical: 4,
  });
}

/** The check's box: a square the icon centers in, as the list's own rows have. */
function indicatorStyle(): ViewStyle {
  return { width: 16, alignItems: "center" };
}
