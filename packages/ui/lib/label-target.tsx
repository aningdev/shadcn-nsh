// Shared label targets: the actions a control with an `id` offers a `Label` while it is mounted.

import { cleanup, effect, untracked } from "nsh";

import { useFieldTarget } from "./field-state";

/** What a label's press asks its control to do. */
export interface LabelTarget {
  /** Takes the keyboard focus: a text field, a select's trigger, a slider. */
  focus?: () => void;
  /** Asks for the control's next value through its own change event: a checkbox, a switch, a radio. */
  press?: () => void;
}

/** One mounted registration. A token keeps a cleanup from removing another's entry. */
interface Entry extends LabelTarget {
  id: string;
  token: object;
}

const registered = new Map<string, Entry>();

/** Names a control without an `id` inside a `Field`, so its `FieldLabel` can still reach it. */
let unnamed = 0;

/** Adds a control under `id`, returning the function that removes just this registration. */
function add(id: string, actions: LabelTarget): () => void {
  const entry: Entry = { id, token: {}, ...actions };
  registered.set(id, entry);
  return () => {
    if (registered.get(id) === entry) registered.delete(id);
  };
}

/**
 * Registers a control's actions for as long as it is mounted. A control inside a `Field` also
 * adds its `id` to the field's slot, so a `FieldLabel` without `htmlFor` can find its one control.
 * A control without an `id` inside a `Field` is registered under a name of its own. A changed
 * `id` replaces the old registration; both go away when the control does.
 */
export function useLabelTarget(id: () => string | undefined, actions: LabelTarget): void {
  const field = useFieldTarget();
  const own = field ? `field-control-${++unnamed}` : undefined;
  effect(() => {
    const name = id() ?? own;
    if (!name) return;
    const remove = add(name, actions);
    // The field's id list is only a place to look on a press; registering here must not make
    // this effect depend on that list, or each registration would undo the one before it.
    const removeFromField = untracked(() => field?.add(name));
    cleanup(() => {
      remove();
      untracked(() => removeFromField?.());
    });
  });
}

/** Calls the action of the control a label names: its toggle, or its focus. Nothing when no control is mounted under that `id`. */
export function pressLabelTarget(id: string): void {
  const target = registered.get(id);
  if (target?.press) target.press();
  else target?.focus?.();
}
