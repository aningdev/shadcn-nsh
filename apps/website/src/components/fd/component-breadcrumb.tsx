import { Link } from "@tanstack/react-router";

import { type ComponentKindId, KIND_LABELS } from "@/lib/kinds";

/** The trail above a component page's title: Components › Kind › Title. */
export function ComponentBreadcrumb({ kind, title }: { kind: ComponentKindId; title: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="text-fd-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <li>
          <Link
            to="/components"
            className="hover:text-fd-foreground no-underline transition-colors"
          >
            Components
          </Link>
        </li>
        <li aria-hidden="true" className="text-fd-border select-none">
          ›
        </li>
        <li>
          <Link
            to="/components"
            hash={kind}
            className="hover:text-fd-foreground no-underline transition-colors"
          >
            {KIND_LABELS[kind]}
          </Link>
        </li>
        <li aria-hidden="true" className="text-fd-border select-none">
          ›
        </li>
        <li>
          <span aria-current="page" className="text-fd-foreground">
            {title}
          </span>
        </li>
      </ol>
    </nav>
  );
}
