"use client";

import { Link } from "@tanstack/react-router";

import { components } from "@/lib/components";
import { KIND_LABELS, KINDS } from "@/lib/kinds";

function groups() {
  return KINDS.map((kind) => ({
    kind,
    items: components.filter((component) => component.kind === kind),
  })).filter((group) => group.items.length > 0);
}

/** The component list as a select, for narrow screens. */
export function ComponentSelect({ current }: { current: string }) {
  return (
    <div className="mb-5 lg:hidden">
      <label className="text-fd-muted-foreground sr-only" htmlFor="component-nav">
        Component
      </label>
      <select
        id="component-nav"
        value={current}
        onChange={(event) => {
          window.location.assign(`/components/${event.currentTarget.value}`);
        }}
        className="border-fd-border bg-fd-card text-fd-foreground h-9 w-full rounded-lg border px-3 text-sm"
      >
        {groups().map((group) => (
          <optgroup key={group.kind} label={KIND_LABELS[group.kind]}>
            {group.items.map((component) => (
              <option key={component.slug} value={component.slug}>
                {component.title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

/** The component list, grouped by kind, for the wide screen's left sidebar. */
export function ComponentSidebar({ current }: { current: string }) {
  return (
    <nav aria-label="Components" className="hidden lg:block">
      <div className="flex flex-col gap-5">
        {groups().map((group) => (
          <div key={group.kind}>
            <p className="text-fd-muted-foreground mb-1.5 px-2 text-[11px] font-semibold tracking-wider uppercase">
              {KIND_LABELS[group.kind]}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((component) => {
                const active = component.slug === current;
                return (
                  <li key={component.slug}>
                    <Link
                      to="/components/$slug"
                      params={{ slug: component.slug }}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-md px-2 py-1.5 text-sm transition-colors ${
                        active
                          ? "bg-fd-accent text-fd-foreground font-medium"
                          : "text-fd-muted-foreground hover:text-fd-foreground"
                      }`}
                    >
                      {component.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
