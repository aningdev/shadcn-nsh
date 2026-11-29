// Shared field state: the state a `Field` gives its label, title, description and controls.
// A control joins this with its own state, so the same check reads both.

import type { JSX } from "nsh";
import { context, signal } from "nsh";

import type { Live } from "./utils";
import { read } from "./utils";

/** The state a wrapping `Field` contributes to its parts and controls. */
export interface FieldState {
  /** The field lays its label out beside the control. */
  horizontal: Live<boolean>;
  /** The field's value does not pass the app's checks. */
  invalid: Live<boolean>;
  /** The field cannot be used. */
  disabled: Live<boolean>;
  /** The controls mounted in this field, by their `id`, for a `FieldLabel` without `htmlFor`. */
  target?: FieldTargetSlot;
}

/** A field's control ids: filled by the controls as they mount, read by its label. */
export interface FieldTargetSlot {
  /** The ids of the controls mounted in the field. */
  ids(): string[];
  /** Adds a control's id while it is mounted; the returned function removes it. */
  add(id: string): () => void;
}

/** The state a control reads from a wrapping `Field`, with its own state joined in. */
export interface JoinedFieldState {
  horizontal(): boolean;
  invalid(): boolean;
  disabled(): boolean;
  /** The ids of the field's mounted controls, when there is a wrapping field. */
  target?: FieldTargetSlot;
}

/** `FieldStateProvider`'s props: the state and the field's parts. */
export interface FieldStateProviderProps extends FieldState {
  /** The field's parts and controls. */
  children?: JSX.Element;
}

const FieldContext = context<FieldState | null>(null);

/** Provides a field's state to its parts and controls. Each value stays live. */
export function FieldStateProvider(props: FieldStateProviderProps): JSX.Element {
  const mounted = signal<{ id: string; token: object }[]>([]);
  const target: FieldTargetSlot = props.target ?? {
    ids: () => mounted().map((entry) => entry.id),
    add: (id) => {
      const token = {};
      mounted.update((list) => [...list, { id, token }]);
      return () => mounted.update((list) => list.filter((entry) => entry.token !== token));
    },
  };
  const state: FieldState = {
    horizontal: () => !!read(props.horizontal),
    invalid: () => !!read(props.invalid),
    disabled: () => !!read(props.disabled),
    target,
  };
  return <FieldContext.Provider value={state}>{props.children}</FieldContext.Provider>;
}

/**
 * Reads the wrapping field's state, or the state of a field that is not there: a control used on
 * its own keeps its own state alone.
 */
export function useFieldState(): JoinedFieldState {
  const field = FieldContext();
  return {
    horizontal: () => !!read(field?.horizontal ?? false),
    invalid: () => !!read(field?.invalid ?? false),
    disabled: () => !!read(field?.disabled ?? false),
    target: field?.target,
  };
}

/** The control-id slot of a wrapping field, when there is one. */
export function useFieldTarget(): FieldTargetSlot | undefined {
  return read(FieldContext())?.target;
}

/** Joins a control's own state with the field's: either one marks it. */
export function joinFieldState(own: { invalid?: Live<boolean>; disabled?: Live<boolean> }) {
  const field = useFieldState();
  return {
    horizontal: () => field.horizontal(),
    invalid: () => !!read(own.invalid) || field.invalid(),
    disabled: () => !!read(own.disabled) || field.disabled(),
    target: field.target,
  };
}
