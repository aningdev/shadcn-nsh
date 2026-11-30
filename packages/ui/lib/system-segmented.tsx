// The registration and system-control decision shared by `TabsList` and `SegmentedList`: segments
// register before the list decides, then the platform draws one `nsh/mobile` control when every
// segment fits it.

import type { JSX } from "nsh";
import { cleanup, context, effect, signal, untracked } from "nsh";
import { SegmentedControl as SystemSegmentedControl } from "nsh/mobile";

import { systemControls } from "../../theme";

/** One segment as the system control needs it, read where the item is drawn. */
export type SystemSegment = {
  value: () => string;
  title: () => string;
  disabled: () => boolean;
  fits: () => boolean;
  onPress?: () => void;
};

/** A list's registered segments and the system control they may become. */
export type SystemSegmented = {
  /** Whether the platform draws the control. Read where the list and its items render. */
  system: () => boolean;
  /** Register a segment; a value keeps the rank it first had. */
  register: (segment: SystemSegment) => number;
  /** Drop a segment that has gone away. */
  unregister: (id: number) => void;
  items: () => { title: string; disabled: boolean }[];
  selectedIndex: (value: string) => number;
  /** The chosen segment's value and press callback; a disabled segment reports nothing. */
  choose: (index: number) => { value: string; onPress?: () => void } | undefined;
};

/**
 * A list's segment registry and the decision to hand drawing to the system. `eligible` states the
 * list's own limits (a size or variant, labels and look overrides); the platform check and the
 * items' `fits` checks are shared here. The decision waits for a commit, after every item has
 * registered.
 */
export function createSystemSegmented(eligible: () => boolean): SystemSegmented {
  const registered: (SystemSegment & { id: number; rank: number })[] = [];
  const ranks = new Map<string, number>();
  const counters = { id: 0, rank: 0 };
  const revision = signal(0);
  const ready = signal(false);

  const register = (segment: SystemSegment) =>
    untracked(() => {
      const value = segment.value();
      const existing = ranks.get(value);
      const rank = existing ?? counters.rank;
      const id = ++counters.id;
      if (existing === undefined) counters.rank += 1;
      ranks.set(value, rank);
      registered.push({ ...segment, id, rank });
      revision.update((n) => n + 1);
      return id;
    });
  const unregister = (id: number) =>
    untracked(() => {
      const at = registered.findIndex((slot) => slot.id === id);
      if (at === -1) return;
      registered.splice(at, 1);
      revision.update((n) => n + 1);
    });
  const segments = () => [...registered].sort((a, b) => a.rank - b.rank);

  effect(() => {
    revision();
    const next = systemControls() && eligible() && registered.every((segment) => segment.fits());
    if (ready() !== next) ready.set(next);
  });

  return {
    system: () => ready(),
    register,
    unregister,
    items: () => {
      revision();
      return segments().map((segment) => ({
        title: segment.title(),
        disabled: segment.disabled(),
      }));
    },
    selectedIndex: (value) => {
      revision();
      const slots = segments();
      const index = slots.findIndex((slot) => slot.value() === value);
      return index === -1 ? slots.length : index;
    },
    choose: (index) => {
      const segment = segments()[index];
      if (!segment || segment.disabled()) return undefined;
      return { value: segment.value(), onPress: segment.onPress };
    },
  };
}

/** Register a part as a system segment and drop it when the part goes away. */
export function registerSystemSegment(list: SystemSegmented | null, segment: SystemSegment): void {
  if (!list) return;
  const id = list.register(segment);
  cleanup(() => list.unregister(id));
}

const SystemSegmentedContext = context<SystemSegmented | null>(null);

/** Share a list's segment registry with the parts under it. */
export function SystemSegmentedProvider(props: {
  list: SystemSegmented;
  children?: JSX.Element;
}): JSX.Element {
  return (
    <SystemSegmentedContext.Provider value={props.list}>
      {props.children}
    </SystemSegmentedContext.Provider>
  );
}

/** The segment registry of the list a part sits in, or `null` outside one. */
export function useSystemSegmented(): SystemSegmented | null {
  return SystemSegmentedContext();
}

/** The system's control when the list decided to use it, over the drawn list it replaces. */
export function SystemSegmentedView(props: {
  list: SystemSegmented;
  value: () => string;
  onChange: (value: string) => void;
  classList?: Record<string, boolean | null | undefined>;
  testID?: string;
}): JSX.Element {
  return (
    <If when={props.list.system()}>
      <SystemSegmentedControl
        items={props.list.items()}
        selectedIndex={props.list.selectedIndex(props.value())}
        classList={props.classList}
        testID={props.testID}
        style={{ alignSelf: "stretch" }}
        onChange={({ index }) => {
          const chosen = props.list.choose(index);
          if (!chosen) return;
          props.onChange(chosen.value);
          chosen.onPress?.();
        }}
      />
    </If>
  );
}

/** A prop the system control cannot take: a look override, a platform look or an extra state. */
export function hasLookOverride(props: object): boolean {
  const values = props as Record<string, unknown>;
  return Object.keys(values).some((key) => {
    const value = values[key];
    return (
      value != null &&
      (key === "class" ||
        key.endsWith("Class") ||
        key === "classList" ||
        key === "style" ||
        key.endsWith("Style") ||
        key === "ios" ||
        key === "android" ||
        key === "windows" ||
        key === "web")
    );
  });
}
