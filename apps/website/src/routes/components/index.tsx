import { createFileRoute, Link } from "@tanstack/react-router";

import { SiteShell } from "@/components/fd/site-shell";
import { components } from "@/lib/components";
import { KIND_LABELS, KINDS } from "@/lib/kinds";
import { SITE_TITLE } from "@/lib/layout.shared";

export const Route = createFileRoute("/components/")({
  component: ComponentsIndexPage,
  head: () => ({
    meta: [
      { title: `Components — ${SITE_TITLE}` },
      {
        name: "description",
        content: "Every shadcn-nsh component, with a live demo and the API it answers to.",
      },
    ],
  }),
});

function ComponentsIndexPage() {
  const groups = KINDS.map((kind) => ({
    kind,
    items: components.filter((component) => component.kind === kind),
  })).filter((group) => group.items.length > 0);

  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6">
        <header className="max-w-2xl">
          <p className="text-fd-muted-foreground mb-2 font-mono text-xs tracking-wider uppercase">
            {components.length} components
          </p>
          <h1 className="text-fd-foreground text-4xl font-semibold tracking-tight">Components</h1>
          <p className="text-fd-muted-foreground mt-3 text-base leading-7">
            Styled, themeable UI for Native Shell, built on nsh/base. Copy a component into your app
            and own it.
          </p>
        </header>

        <div className="mt-10 flex flex-col gap-10">
          {groups.map((group) => (
            <section key={group.kind} id={group.kind} className="scroll-mt-24">
              <div className="mb-3 flex items-baseline gap-2">
                <h2 className="text-fd-foreground text-lg font-semibold tracking-tight">
                  {KIND_LABELS[group.kind]}
                </h2>
                <span className="text-fd-muted-foreground text-sm">{group.items.length}</span>
              </div>
              <ul className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
                {group.items.map((component) => (
                  <li key={component.slug} className="min-w-0">
                    <Link
                      to="/components/$slug"
                      params={{ slug: component.slug }}
                      className="border-fd-border bg-fd-card hover:border-fd-ring/60 hover:bg-fd-accent/40 flex h-full min-w-0 flex-col gap-1.5 rounded-xl border p-4 no-underline transition-colors"
                    >
                      <span className="text-fd-foreground text-sm font-semibold">
                        {component.title}
                      </span>
                      <span className="text-fd-muted-foreground text-sm leading-6">
                        {component.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
