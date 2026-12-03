/**
 * The components' three kinds: aligned with an NSH element, this library's own, or drawn by the
 * platform. The sidebar and the components index group the set by these, one kind per component, in
 * this order.
 *
 * A component is not filed by hand. `src/lib/official.ts` says which NSH element
 * (https://nsh.dev/elements) each page answers for, and a page listed by an `NSH_ELEMENTS` row is
 * aligned; one listed by none is ours, whether or not shadcn/ui has one. A component whose registry
 * item declares an `nshDependencies` module is a system component: its file draws the platform's
 * control on the platforms that have one, so `shadcn-nsh` does not export it and an app installs it
 * to get it. Adding a component therefore means registering it in `official.ts` or declaring its
 * module in `registry.json`, and its kind follows. `bun run check:pages` checks the generated list.
 */
import { NSH_ELEMENTS } from "./official";

export type ComponentKindId = "official" | "own" | "system";

/** What a kind is called in the sidebar and on the components index. */
export const KIND_LABELS: Record<ComponentKindId, string> = {
  official: "Base",
  own: "Enhanced",
  system: "System",
};

/** The kinds, in the order they are listed everywhere. */
export const KINDS: readonly ComponentKindId[] = ["official", "own", "system"];

/**
 * Every page an NSH element row serves. The rows are the one place a page is registered, so this set
 * is derived once here rather than written down again.
 */
const ALIGNED: ReadonlySet<string> = new Set(NSH_ELEMENTS.flatMap((entry) => entry.ours));

/**
 * The kind of a page: drawn by the platform when its registry item declares an `nshm`, aligned with
 * an NSH element when `official.ts` lists it, and ours otherwise.
 */
export function kindOf(slug: string, nshDependencies: readonly unknown[] = []): ComponentKindId {
  if (nshDependencies.length > 0) return "system";
  return ALIGNED.has(slug) ? "official" : "own";
}
