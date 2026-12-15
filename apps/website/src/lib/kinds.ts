/**
 * The components' five kinds: aligned with an NSH element, this library's own, bound to the
 * desktop, bound to mobile, or drawn by the platform. The sidebar and the components index group
 * the set by these, one kind per component, in this order.
 *
 * A component is not filed by hand. `src/lib/official.ts` says which NSH element
 * (https://nsh.dev/elements) each page answers for, and a page listed by an `NSH_ELEMENTS` row is
 * aligned; one listed by none is ours, whether or not shadcn/ui has one. A component whose registry
 * item declares an `nshDependencies` module is a system component: its file draws the platform's
 * control on the platforms that have one, so `shadcn-nsh` does not export it and an app installs it
 * to get it. A component whose item declares `meta.platform` as `desktop` or `mobile` works on that
 * platform only and is filed under Desktop or Mobile; a system item stays System. Adding a component
 * therefore means registering it in `official.ts` or declaring its module or platform in
 * `registry.json`, and its kind follows. `bun run check:pages` checks the generated list.
 */
import { NSH_ELEMENTS } from "./official";

/** The platforms a component's registry item can bind it to (`meta.platform`). */
export type ComponentPlatform = "desktop" | "mobile";

export type ComponentKindId = "official" | "own" | "desktop" | "mobile" | "system";

/** What a kind is called in the sidebar and on the components index. */
export const KIND_LABELS: Record<ComponentKindId, string> = {
  official: "Base",
  own: "Enhanced",
  desktop: "Desktop",
  mobile: "Mobile",
  system: "System",
};

/** The kinds, in the order they are listed everywhere. */
export const KINDS: readonly ComponentKindId[] = ["official", "own", "desktop", "mobile", "system"];

/**
 * Every page an NSH element row serves. The rows are the one place a page is registered, so this set
 * is derived once here rather than written down again.
 */
const ALIGNED: ReadonlySet<string> = new Set(NSH_ELEMENTS.flatMap((entry) => entry.ours));

/**
 * The kind of a page: drawn by the platform when its registry item declares an `nshm`, bound to
 * the desktop or mobile when its item declares `meta.platform`, aligned with an NSH element when
 * `official.ts` lists it, and ours otherwise.
 */
export function kindOf(
  slug: string,
  nshDependencies: readonly unknown[] = [],
  platform?: ComponentPlatform,
): ComponentKindId {
  if (nshDependencies.length > 0) return "system";
  if (platform !== undefined) return platform;
  return ALIGNED.has(slug) ? "official" : "own";
}
