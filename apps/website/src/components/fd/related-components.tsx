import { Link } from "@tanstack/react-router";

import { type ComponentDoc, getComponentBySlug } from "@/lib/components";

/** Cards for the related component pages named in a page's frontmatter. */
export function RelatedComponents({ slugs }: { slugs: readonly string[] }) {
  const related = slugs
    .map((slug) => getComponentBySlug(slug))
    .filter((component): component is ComponentDoc => component !== undefined);
  if (related.length === 0) return null;

  return (
    <section className="mt-10" aria-labelledby="related-components">
      <h2
        id="related-components"
        className="text-fd-foreground text-lg font-semibold tracking-tight"
      >
        Related
      </h2>
      <ul className="mt-3 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
        {related.map((component) => (
          <li key={component.slug} className="min-w-0">
            <Link
              to="/components/$slug"
              params={{ slug: component.slug }}
              className="border-fd-border bg-fd-card hover:border-fd-ring/60 hover:bg-fd-accent/40 flex h-full min-w-0 flex-col gap-1.5 rounded-xl border p-4 no-underline transition-colors"
            >
              <span className="text-fd-foreground text-sm font-semibold">{component.title}</span>
              <span className="text-fd-muted-foreground text-sm leading-6">
                {component.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
