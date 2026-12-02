// Shared system-control props: whether what a component is given is what the platform's control
// can draw. Each component that hands drawing to `nsh/mobile` lists the props it hands over;
// anything else keeps the drawn component.

/** What a system control can express: the props it takes as they are, and the values it takes of
 * the ones it only sometimes can. */
export interface SystemControlProps {
  /** Props the system control takes unchanged, whatever their value (`value`, `accessibilityLabel`). */
  takes: readonly string[];
  /** Props it takes for some values only, e.g. a bound in its own form. */
  accepts?: Readonly<Record<string, (value: unknown) => boolean>>;
}

const takesCache = new WeakMap<readonly string[], ReadonlySet<string>>();

function takesSet(takes: readonly string[]): ReadonlySet<string> {
  let set = takesCache.get(takes);
  if (!set) {
    set = new Set(takes);
    takesCache.set(takes, set);
  }
  return set;
}

/**
 * Whether every prop set here is one the system control can express. Read it where the control is
 * drawn, in a getter: it reads the props then, so one set later falls back to the drawn component.
 */
export function fitsSystemControl(props: object, expressible: SystemControlProps): boolean {
  const values = props as Record<string, unknown>;
  const takes = takesSet(expressible.takes);
  for (const key of Object.keys(values)) {
    if (takes.has(key)) continue;
    const value = values[key];
    if (value == null) continue;
    if (expressible.accepts?.[key]?.(value)) continue;
    return false;
  }
  return true;
}
