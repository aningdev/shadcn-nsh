import { Link } from "@tanstack/react-router";

import { type ComponentDoc, components } from "@/lib/components";
import { KIND_LABELS } from "@/lib/kinds";

/** The previous and next component pages, in the generated list's order. */
export function ComponentPager({ slug }: { slug: string }) {
  const index = components.findIndex((component) => component.slug === slug);
  if (index < 0) return null;
  const previous = components[index - 1];
  const next = components[index + 1];
  if (!previous && !next) return null;

  return (
    <nav aria-label="Component pages" className="mt-10 grid gap-3 sm:grid-cols-2">
      {previous ? <PagerCard direction="Previous" component={previous} /> : null}
      {next ? <PagerCard direction="Next" component={next} align="right" /> : null}
    </nav>
  );
}

function PagerCard({
  direction,
  component,
  align,
}: {
  direction: string;
  component: ComponentDoc;
  align?: "right";
}) {
  return (
    <Link
      to="/components/$slug"
      params={{ slug: component.slug }}
      className={`border-fd-border bg-fd-card hover:border-fd-ring/60 hover:bg-fd-accent/40 flex flex-col gap-1 rounded-xl border p-4 no-underline transition-colors ${
        align === "right" ? "sm:col-start-2 sm:items-end sm:text-right" : ""
      }`}
    >
      <span className="text-fd-muted-foreground text-xs font-medium tracking-wide uppercase">
        {direction}
      </span>
      <span className="text-fd-foreground text-sm font-semibold">{component.title}</span>
      <span className="text-fd-muted-foreground text-xs">{KIND_LABELS[component.kind]}</span>
    </Link>
  );
}
