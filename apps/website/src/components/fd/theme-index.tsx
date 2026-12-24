import { ThemeCardGrid } from "@/components/fd/theme-cards";

/**
 * The overview's list of themes (`content/docs/themes.mdx`): one card per palette of a tier, linking
 * to its page. The cards are `themePages()`, so a palette in `apps/showcase/lib/palettes.ts` is a card here.
 * `#theme-<id>` still lands on that card. The title and the external reference are separate links.
 */
export function ThemeIndex({ tier }: { tier: "core" | "preset" }) {
  return <ThemeCardGrid tier={tier} />;
}
