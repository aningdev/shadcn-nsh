// Shared field state: the state a `Field` gives its label, title, description and controls.
// A control joins this with its own state, so the same check reads both.

import type { JSX } from "nsh";
import { context } from "nsh";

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
}

/** The state a control reads from a wrapping `Field`, with its own state joined in. */
export interface JoinedFieldState {
  horizontal(): boolean;
  invalid(): boolean;
  disabled(): boolean;
}

/** `FieldStateProvider`'s props: the state and the field's parts. */
export interface FieldStateProviderProps extends FieldState {
  /** The field's parts and controls. */
  children?: JSX.Element;
}

const FieldContext = context<FieldState | null>(null);

/** Provides a field's state to its parts and controls. Each value stays live. */
export function FieldStateProvider(props: FieldStateProviderProps): JSX.Element {
  const state: FieldState = {
    horizontal: () => !!read(props.horizontal),
    invalid: () => !!read(props.invalid),
    disabled: () => !!read(props.disabled),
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
  };
}

/** Joins a control's own state with the field's: either one marks it. */
export function joinFieldState(own: { invalid?: Live<boolean>; disabled?: Live<boolean> }) {
  const field = useFieldState();
  return {
    horizontal: () => field.horizontal(),
    invalid: () => !!read(own.invalid) || field.invalid(),
    disabled: () => !!read(own.disabled) || field.disabled(),
  };
}
