// A text field that suggests as you type: the value is the text, choosing a suggestion fills it.
// Suggestions are given as items or loaded by an async source; matching ranks and highlights them.

import type { JSX, ViewProps, ViewRef } from "nsh";
import { cleanup, context, effect, signal, split, Text, View, type Signal } from "nsh";
import { Popover as BasePopover, type OpenChangeReason } from "nsh/base";
import { t } from "nsh/i18n";

import { colors, control, font } from "../theme";
import { Input, type InputProps } from "./input";
import { Item } from "./item";
import {
  createAsyncOptions,
  type AsyncOptionsController,
  type AsyncOptionsLoader,
  type AsyncOptionsState,
  type AsyncOptionsStatus,
} from "./lib/async-options";
import { createCollection } from "./lib/collection";
import { disabledClass } from "./lib/feedback";
import { listPopup, listPopupProps, ListPopupEmpty } from "./lib/list-popup";
import { joinClass, lookClasses, weightClass } from "./lib/look";
import { matchAny, matchText, type MatchRange } from "./lib/match";
import { motionClass } from "./lib/motion";
import { itemRadius, itemSpacing, rowVerticalPad } from "./lib/popup";
import type { PopupPositioning } from "./lib/popup";
import {
  createControllable,
  createOpenState,
  createReactiveSlot,
  type ChangeDetails,
  type ChangeReport,
  type RegisteredItem,
  type Slot,
} from "./lib/state";
import { Spinner } from "./spinner";

/** A suggestion: what it fills in, what it shows, and the words that match the typed text. */
export type AutocompleteOption = {
  /** The value recorded when chosen; a string option is both this and its label. */
  value: string;
  /** What the row shows and the text filled into the field; the value when left out. */
  label?: string;
  /** A quieter line under the label. */
  description?: string;
  /** Extra words the query may match (a synonym, a code). */
  keywords?: readonly string[];
  /** It cannot be chosen. */
  disabled?: boolean;
};

/** Why the autocomplete's text changed: choosing a suggestion, or typing. */
export type AutocompleteChangeReason = "itemPress" | "none";

/** Why its list opened or closed: `nsh/base`'s `OpenChangeReason`. */
export type AutocompleteOpenChangeReason = OpenChangeReason;

/** What an async source loads and the signal it is given. */
export type AutocompleteLoadContext = { readonly signal: AbortSignal };
/** Loads suggestions for a query; the signal aborts when the query changes or the field unmounts. */
export type AutocompleteLoader = AsyncOptionsLoader<AutocompleteOption>;

/** The text field's value: the text itself, not an option. */
export type AutocompleteProps = Omit<ViewProps, "children"> & {
  /** The typed text (controlled). Leave it out and the root keeps it, from `defaultValue`. */
  value?: string;
  /** The text at first, while `value` is not set. */
  defaultValue?: string;
  /** The text changed: typing, or choosing a suggestion (`details.reason` says which). */
  onValueChange?: (value: string, details: ChangeDetails<AutocompleteChangeReason>) => void;
  /** A suggestion was picked: its option (the text already went through `onValueChange`). */
  onSelect?: (option: AutocompleteOption) => void;
  /** Open (controlled): the app owns it and changes it in `onOpenChange`. */
  open?: boolean | null;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, details: ChangeDetails<AutocompleteOpenChangeReason>) => void;
  /** The suggestions, in order. They are matched, ranked and highlighted against the text. */
  items?: readonly (string | AutocompleteOption)[];
  /** Load suggestions asynchronously for the text; the debounce, abort and status are handled. */
  load?: AutocompleteLoader;
  /** Milliseconds to wait after typing before `load` is called.
   * @default 200
   */
  debounce?: number;
  /** Queries shorter than this load nothing and show no async suggestions.
   * @default 0
   */
  minLength?: number;
  /** It does not open or take input. */
  disabled?: boolean;
  /** What the field shows while empty. */
  placeholder?: string;
  /** The empty-list text; `ui.noResults` by default. */
  emptyText?: string;
  /** The loading text; `ui.autocomplete.loading` by default. */
  loadingText?: string;
  /** The error text; `ui.autocomplete.error` by default. */
  errorText?: string;
  children?: JSX.Element;
};

/** The root: value, open state, suggestions and feedback slots. */
export function Autocomplete(props: AutocompleteProps) {
  const [, rest] = split(props, [
    "value",
    "defaultValue",
    "onValueChange",
    "onSelect",
    "open",
    "defaultOpen",
    "onOpenChange",
    "items",
    "load",
    "debounce",
    "minLength",
    "disabled",
    "placeholder",
    "emptyText",
    "loadingText",
    "errorText",
    "children",
    "class",
    "classList",
    "style",
  ]);
  const state = createControllable<string, AutocompleteChangeReason>({
    get value() {
      return props.value;
    },
    defaultValue: props.defaultValue ?? "",
    onValueChange: props.onValueChange,
  });
  const openState = createOpenState<AutocompleteOpenChangeReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
  });
  const trigger: Slot<JSX.Element> = createReactiveSlot<JSX.Element>();
  const emptyUI = createReactiveSlot<() => JSX.Element>();
  const statusUI = createReactiveSlot<() => JSX.Element>();
  const disabled = () => Boolean(props.disabled);

  const declared = signal<Entry[]>([]);
  const declare = (entry: Entry) => {
    declared.update((list) => {
      const at = list.findIndex((item) => item.value === entry.value);
      if (at >= 0) {
        const next = list.slice();
        next[at] = entry;
        return next;
      }
      return [...list, entry];
    });
  };
  const undeclare = (value: string) => {
    declared.update((list) => list.filter((item) => item.value !== value));
  };

  const load = props.load;
  const asyncSource: AsyncOptionsController<AutocompleteOption> | undefined = load
    ? createAsyncOptions<AutocompleteOption>({
        load,
        debounce: props.debounce,
        minLength: props.minLength,
        query: state.value(),
      })
    : undefined;
  const asyncState = signal<AsyncOptionsState<AutocompleteOption>>(
    asyncSource?.getState() ?? { query: "", status: "idle", items: [], error: null },
  );
  if (asyncSource) {
    const unsubscribe = asyncSource.subscribe((snapshot) => asyncState.set(snapshot));
    cleanup(() => {
      unsubscribe();
      asyncSource.dispose();
    });
  }

  const query = () => state.value();
  const entryFrom = (option: string | AutocompleteOption): Entry => {
    if (typeof option === "string") return { value: option, title: option, label: option };
    return {
      value: option.value,
      title: option.label ?? option.value,
      label: option.label ?? option.value,
      description: option.description,
      keywords: option.keywords,
      disabled: !!option.disabled,
    };
  };

  /** The suggestions to show, ranked and with highlight ranges when matching statically. */
  const entries = (): Entry[] => {
    const text = query();
    const async = asyncSource !== undefined;
    const base = async
      ? asyncState().items.map(entryFrom)
      : [...(props.items ?? []).map(entryFrom), ...declared()];
    if (async) {
      return base.map((entry) => ({
        ...entry,
        ranges: matchText(entry.label, text)?.ranges ?? [],
      }));
    }
    if (text.trim() === "") return base.map((entry) => ({ ...entry, ranges: [] }));
    const ranked: { entry: Entry; score: number; ranges: readonly MatchRange[] }[] = [];
    for (const entry of base) {
      const labelMatch = matchText(entry.label, text);
      if (labelMatch) {
        ranked.push({ entry, score: labelMatch.score, ranges: labelMatch.ranges });
        continue;
      }
      const other = matchAny(
        [entry.description ?? "", ...(entry.keywords ?? [])].filter((word) => word !== ""),
        text,
      );
      if (other) ranked.push({ entry, score: other.score, ranges: [] });
    }
    ranked.sort((a, b) => b.score - a.score);
    return ranked.map(({ entry, ranges }) => ({ ...entry, ranges }));
  };

  const status = (): AsyncOptionsStatus => {
    if (asyncSource) return asyncState().status;
    const text = query();
    return text.trim() !== "" && entries().length === 0 ? "empty" : "idle";
  };

  const choose = (value: string, source: "mouse" | "keyboard") => {
    const entry = entries().find((item) => item.value === value);
    if (!entry || entry.disabled || disabled() || !openState.open()) return;
    const applied = state.setValue(entry.label, { reason: "itemPress", source });
    const text = applied ? entry.label : state.value();
    const option: AutocompleteOption = {
      value: entry.value,
      label: entry.label,
      ...(entry.description !== undefined ? { description: entry.description } : {}),
      ...(entry.keywords !== undefined ? { keywords: entry.keywords } : {}),
      ...(entry.disabled ? { disabled: true } : {}),
    };
    props.onSelect?.(option);
    asyncSource?.setQuery(text);
    openState.setOpen(false, { reason: "select", source });
    collection.highlight(null);
  };

  const collection = createCollection<Entry>({
    disabled,
    textField: () => true,
    selected: () => [],
    onActivate: (value) => choose(value, "keyboard"),
  });

  effect(() => {
    collection.items.items.set(entries());
  });

  const listRef = signal<ViewRef | undefined>(undefined);
  const visible = () => (entries().length > 0 || status() !== "idle" ? true : false);
  const effectiveOpen = () => openState.open() && visible();

  const ctx: AutocompleteContextValue = {
    state,
    openState,
    disabled,
    query,
    entries,
    status,
    choose,
    collection,
    listRef,
    trigger,
    emptyUI,
    statusUI,
    declare,
    undeclare,
    asyncSource,
    open: effectiveOpen,
    setOpen: (next, details) => openState.setOpen(next, details),
    setQuery: (next) => {
      asyncSource?.setQuery(next);
    },
    emptyText: () => props.emptyText ?? t("ui.noResults"),
    loadingText: () => props.loadingText ?? t("ui.autocomplete.loading"),
    errorText: () => props.errorText ?? t("ui.autocomplete.error"),
    props: {
      get placeholder() {
        return props.placeholder;
      },
    },
  };

  return (
    <AutocompleteContext.Provider value={ctx}>
      <View
        {...rest}
        class={joinClass("flex-col", props.class)}
        classList={props.classList}
        style={props.style}
      >
        {props.children}
      </View>
    </AutocompleteContext.Provider>
  );
}

/** The field. Every `Input` prop passes through but the ones the root owns. */
export type AutocompleteInputProps = Omit<
  InputProps,
  "value" | "defaultValue" | "onValueChange" | "onFocus" | "onBlur" | "disabled" | "placeholder"
> & {
  /** What the field shows while empty; the root's `placeholder`. */
  placeholder?: string;
  onFocus?: () => void;
  onBlur?: () => void;
};

/** The text field, placed by `AutocompleteList` as its trigger. */
export function AutocompleteInput(props: AutocompleteInputProps) {
  const ctx = useAutocomplete();
  const [, rest] = split(props, [
    "placeholder",
    "onFocus",
    "onBlur",
    "class",
    "style",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "accessibilityControls",
    "accessibilityActiveDescendant",
  ]);
  const listElement = () => ctx.listRef();
  ctx.trigger.set(
    <Input
      {...rest}
      value={ctx.state.value()}
      disabled={ctx.disabled()}
      placeholder={props.placeholder ?? ctx.props.placeholder}
      accessibilityControls={listElement()}
      class={props.class}
      style={props.style}
      onFocus={() => {
        if (ctx.disabled()) return;
        ctx.collection.focusIn();
        ctx.setOpen(true, { reason: "focus" });
        props.onFocus?.();
      }}
      onBlur={() => {
        ctx.collection.focusOut();
        props.onBlur?.();
      }}
      onValueChange={(next, details) => {
        if (ctx.disabled()) return;
        const applied = ctx.state.setValue(next, {
          reason: "none",
          ...(details.event ? { event: details.event } : {}),
        });
        const text = applied ? next : ctx.state.value();
        ctx.collection.focusIn();
        ctx.setQuery(text);
        ctx.collection.highlight(null);
        ctx.setOpen(true, { reason: "inputChange" });
      }}
      onKeyPress={(event) => {
        if (ctx.disabled()) return;
        const key = event.key;
        if (key === "down" || key === "arrowdown") {
          ctx.collection.move(1);
        } else if (key === "up" || key === "arrowup") {
          ctx.collection.move(-1);
        } else if (key === "enter" || key === "Enter") {
          const current = ctx.collection.current();
          if (ctx.open() && current !== null) ctx.choose(current, "keyboard");
        }
        props.onKeyPress?.(event);
      }}
    />,
  );
  return null;
}

/** The list: places the registered input and shows the suggestions, feedback, or sheet. */
export type AutocompleteListProps = Omit<ViewProps, "children" | "role"> &
  PopupPositioning & {
    /** Let the popup match at least this width (a pointer screen): a field's width. */
    listMinWidth?: number;
    /** The max height of the scrolling rows. */
    maxHeight?: number;
    children?: JSX.Element;
  };

/** The popup list of suggestions and its feedback. */
export function AutocompleteList(props: AutocompleteListProps) {
  const ctx = useAutocomplete();
  const [, rest] = split(props, [
    "side",
    "align",
    "sideOffset",
    "collisionPadding",
    "listMinWidth",
    "maxHeight",
    "children",
    "class",
    "classList",
    "style",
  ]);
  const popup = (): ReturnType<typeof listPopupProps> =>
    listPopupProps({ minWidth: props.listMinWidth });
  const look = () => lookClasses(listPopup({ minWidth: props.listMinWidth }));
  return (
    <View style={{ flexDirection: "column" }}>
      {props.children}
      <BasePopover
        open={ctx.open()}
        trigger={ctx.trigger.get() ?? <View />}
        placement={props.side ?? "bottom"}
        align={props.align ?? "start"}
        offset={props.sideOffset ?? popup().offset}
        margin={props.collisionPadding ?? popup().margin}
        popupClass={popup().popupClass}
        popupStyle={popup().popupStyle}
        popupStartingStyle={popup().popupStartingStyle}
        closeOnEscape
        closeOnPressOutside
        onOpenChange={({ open, reason }) => {
          if (ctx.disabled()) return;
          // A press on the field toggles a popover; here the field is an editor, so it stays open.
          if (!open && reason === "triggerPress") return;
          ctx.setOpen(open, { reason });
        }}
      >
        <View
          {...rest}
          role="listbox"
          ref={(view) => {
            ctx.listRef.set(view ?? undefined);
          }}
          class={joinClass(look().class, props.class)}
          classList={props.classList}
          style={[look().rest, { flexDirection: "column" }, props.style ?? null]}
        >
          <Each of={ctx.entries()} key={(entry) => entry.value}>
            {(entry) => <AutocompleteRow entry={entry} />}
          </Each>
          <AutocompleteFeedback />
        </View>
      </BasePopover>
    </View>
  );
}

/** A declarative suggestion; `label` (or `children`) is what choosing fills in. */
export type AutocompleteItemProps = Omit<AutocompleteOption, "value"> & {
  value: string;
  children?: string;
};

/** A suggestion given as a child of the root. */
export function AutocompleteItem(props: AutocompleteItemProps) {
  const ctx = useAutocomplete();
  const entry = (): Entry => {
    // children-lint: a string the item fills in, never drawn; re-read when it changes.
    const label = props.label ?? props.children ?? props.value;
    return {
      value: props.value,
      title: label,
      label,
      description: props.description,
      keywords: props.keywords,
      disabled: !!props.disabled,
    };
  };
  const current = entry();
  ctx.declare(current);
  cleanup(() => ctx.undeclare(props.value));
  effect(() => {
    ctx.declare(entry());
  });
  return null;
}

/** The empty-list message shown and announced while no suggestion matches. */
export type AutocompleteEmptyProps = Omit<ViewProps, "children"> & {
  children?: string | JSX.Element;
};

/** The empty state; its own content replaces the root's `emptyText`. */
export function AutocompleteEmpty(props: AutocompleteEmptyProps) {
  const ctx = useAutocomplete();
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  ctx.emptyUI.set(() => {
    // children-lint: the empty state is drawn when nothing matches; re-read when it changes.
    const content = props.children;
    const label = typeof content === "string" ? content : ctx.emptyText();
    return (
      <View
        {...rest}
        role="alert"
        android={{ accessibilityLiveRegion: "polite" }}
        class={joinClass("items-center justify-center", props.class)}
        classList={props.classList}
        style={props.style ?? null}
      >
        {typeof content === "string" || content == null ? (
          <ListPopupEmpty label={label} />
        ) : (
          content
        )}
      </View>
    );
  });
  return null;
}

/** The loading and error status message, announced as it changes. */
export type AutocompleteStatusProps = Omit<ViewProps, "children"> & {
  children?: string | JSX.Element;
};

/** The loading/error state; its own content replaces the root's `loadingText` / `errorText`. */
export function AutocompleteStatus(props: AutocompleteStatusProps) {
  const ctx = useAutocomplete();
  const [, rest] = split(props, ["children", "class", "classList", "style"]);
  ctx.statusUI.set(() => {
    const current = ctx.status();
    // children-lint: the loading and error message, re-read when it changes.
    const content = props.children;
    const text = () =>
      typeof content === "string"
        ? content
        : current === "error"
          ? ctx.errorText()
          : ctx.loadingText();
    return (
      <View
        {...rest}
        role="alert"
        android={{ accessibilityLiveRegion: current === "error" ? "assertive" : "polite" }}
        class={joinClass("items-center justify-center", props.class)}
        classList={props.classList}
        style={[{ paddingVertical: 20 }, props.style ?? null]}
      >
        {typeof content === "string" || content == null ? (
          current === "loading" ? (
            <View class="flex-row items-center justify-center" style={{ gap: 8 }}>
              <Spinner diameter={16} tint={colors.mutedForeground} />
              <Text
                class="text-muted-foreground"
                style={{ fontSize: font.size("label"), textAlign: "center" }}
              >
                {text()}
              </Text>
            </View>
          ) : (
            <Text
              class="text-muted-foreground"
              style={{ fontSize: font.size("label"), textAlign: "center" }}
            >
              {text()}
            </Text>
          )
        ) : (
          content
        )}
      </View>
    );
  });
  return null;
}

// Private helpers

type Entry = RegisteredItem & {
  label: string;
  description?: string;
  keywords?: readonly string[];
  ranges?: readonly MatchRange[];
};

type AutocompleteContextValue = {
  state: ReturnType<typeof createControllable<string, AutocompleteChangeReason>>;
  openState: ReturnType<typeof createOpenState<AutocompleteOpenChangeReason>>;
  disabled: () => boolean;
  query: () => string;
  entries: () => Entry[];
  status: () => AsyncOptionsStatus;
  choose: (value: string, source: "mouse" | "keyboard") => void;
  collection: ReturnType<typeof createCollection<Entry>>;
  listRef: Signal<ViewRef | undefined>;
  trigger: Slot<JSX.Element>;
  emptyUI: Slot<() => JSX.Element>;
  statusUI: Slot<() => JSX.Element>;
  declare: (entry: Entry) => void;
  undeclare: (value: string) => void;
  asyncSource?: AsyncOptionsController<AutocompleteOption>;
  open: () => boolean;
  setOpen: (next: boolean, details?: ChangeReport<AutocompleteOpenChangeReason>) => void;
  setQuery: (next: string) => void;
  emptyText: () => string;
  loadingText: () => string;
  errorText: () => string;
  props: {
    readonly placeholder?: string;
  };
};

const AutocompleteContext = context<AutocompleteContextValue | null>(null);

function useAutocomplete() {
  const ctx = AutocompleteContext();
  if (!ctx) throw new Error("Autocomplete parts must be used within <Autocomplete>");
  return ctx;
}

function rowClass(highlighted: boolean): string {
  const edge = control("list").edgeClass;
  return `group ${motionClass("colors")} ${control("list").hoverClass} ${disabledClass()}${
    highlighted ? ` ${control("list").fillClass}${edge ? ` ${edge}` : ""}` : ""
  }`;
}

function AutocompleteRow(props: { entry: () => Entry }) {
  const ctx = useAutocomplete();
  const entry = () => props.entry();
  const highlighted = () => ctx.collection.highlighted() === entry().value;
  return (
    <Item
      role="option"
      accessibilityState={{
        selected: false,
        disabled: !!entry().disabled,
        expanded: ctx.open(),
      }}
      disabled={!!entry().disabled}
      selectable={false}
      class={rowClass(highlighted())}
      style={{
        minHeight: 36,
        paddingVertical: rowVerticalPad(),
        paddingHorizontal: itemSpacing.pad,
        borderRadius: itemRadius(),
        flexDirection: "column",
        alignItems: "stretch",
        justifyContent: "center",
        gap: 2,
      }}
      onPress={() => {
        ctx.choose(entry().value, "mouse");
      }}
      onMouseEnter={() => {
        if (!entry().disabled) ctx.collection.highlight(entry().value);
      }}
    >
      <HighlightedTitle label={entry().label} ranges={entry().ranges ?? []} />
      <If when={entry().description}>
        <Text
          class="text-muted-foreground"
          style={{ numberOfLines: 1, fontSize: font.size("detail") }}
        >
          {entry().description}
        </Text>
      </If>
    </Item>
  );
}

function HighlightedTitle(props: { label: string; ranges: readonly MatchRange[] }) {
  const pieces = () => {
    const label = props.label;
    const ranges = props.ranges;
    if (ranges.length === 0) return [{ text: label, match: false }];
    const out: { text: string; match: boolean }[] = [];
    let at = 0;
    for (const range of ranges) {
      if (range.start > at) out.push({ text: label.slice(at, range.start), match: false });
      if (range.end > range.start)
        out.push({ text: label.slice(range.start, range.end), match: true });
      at = Math.max(at, range.end);
    }
    if (at < label.length) out.push({ text: label.slice(at), match: false });
    return out;
  };
  return (
    <Text class="text-popover-foreground" style={{ numberOfLines: 1, fontSize: font.size("body") }}>
      <Each of={pieces()} key="index">
        {(piece) => (
          <Text class={piece().match ? weightClass(font.weight("title")) : undefined}>
            {piece().text}
          </Text>
        )}
      </Each>
    </Text>
  );
}

function AutocompleteFeedback() {
  const ctx = useAutocomplete();
  const empty = () => ctx.emptyUI.get()?.();
  const status = () => ctx.statusUI.get()?.();
  const current = () => ctx.status();
  return (
    <>
      <If when={current() === "empty"}>
        {empty() ?? (
          <View role="alert" android={{ accessibilityLiveRegion: "polite" }}>
            <ListPopupEmpty label={ctx.emptyText()} />
          </View>
        )}
      </If>
      <If when={current() === "loading" || current() === "error"}>
        {status() ?? (
          <View
            role="alert"
            android={{ accessibilityLiveRegion: current() === "error" ? "assertive" : "polite" }}
            style={{ alignItems: "center", justifyContent: "center", paddingVertical: 20 }}
          >
            {current() === "loading" ? (
              <View class="flex-row items-center justify-center" style={{ gap: 8 }}>
                <Spinner diameter={16} tint={colors.mutedForeground} />
                <Text
                  class="text-muted-foreground"
                  style={{ fontSize: font.size("label"), textAlign: "center" }}
                >
                  {ctx.loadingText()}
                </Text>
              </View>
            ) : (
              <Text
                class="text-muted-foreground"
                style={{ fontSize: font.size("label"), textAlign: "center" }}
              >
                {ctx.errorText()}
              </Text>
            )}
          </View>
        )}
      </If>
    </>
  );
}
