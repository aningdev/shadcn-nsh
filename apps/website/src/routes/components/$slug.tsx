import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { ArrowUpRight } from "lucide-react";
import { Suspense, use, type ReactNode } from "react";

import { CommandBlock } from "@/components/fd/command-block";
import { ComponentBreadcrumb } from "@/components/fd/component-breadcrumb";
import { ComponentSelect, ComponentSidebar } from "@/components/fd/component-nav";
import { ComponentPager } from "@/components/fd/component-pager";
import { getMDXComponents } from "@/components/fd/mdx";
import { PlayerPanel } from "@/components/fd/player-panel";
import { RelatedComponents } from "@/components/fd/related-components";
import { SiteShell } from "@/components/fd/site-shell";
import { getComponentBySlug } from "@/lib/components";
import { KIND_LABELS } from "@/lib/kinds";
import { EDIT_BASE, SITE_TITLE } from "@/lib/layout.shared";
import { nshElementUrl, shadcnUrl } from "@/lib/official";
import { docs, source } from "@/lib/source";

type ComponentPageData = {
  slug: string;
  path: string;
  title: string;
  description?: string;
};

export const Route = createFileRoute("/components/$slug")({
  component: Page,
  head: ({ loaderData }) => {
    const page = loaderData as ComponentPageData | undefined;
    return {
      meta: page
        ? [
            { title: `${page.title} — ${SITE_TITLE}` },
            { name: "description", content: page.description ?? "" },
          ]
        : [],
    };
  },
  loader: async ({ params }) => {
    const slug = params.slug;
    if (!getComponentBySlug(slug)) throw notFound();
    const data = await loadComponentPage({ data: slug });
    if (!data) throw notFound();
    await docs.getPage(data.path)?.preload();
    return data;
  },
});

const loadComponentPage = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data: slug }): Promise<ComponentPageData | null> => {
    const component = getComponentBySlug(slug);
    const page = source.getPage(["components", slug]);
    if (!component || !page) return null;
    return {
      slug,
      path: page.path,
      title: page.data.title ?? component.title,
      description: page.data.description ?? component.description,
    };
  });

function Section({ name, children }: { name?: string; children?: ReactNode }) {
  switch (name) {
    case "Installation":
    case "Usage":
    case "Composition":
      return null;
    case "Examples":
      return (
        <section className="mt-8 flex flex-col gap-3 [&>h2]:mb-1 [&>h2]:text-xl [&>h2]:font-semibold [&>h2]:tracking-tight">
          {children}
        </section>
      );
    case "API":
      return (
        <details className="border-fd-border bg-fd-card mt-5 rounded-xl border">
          <summary className="text-fd-foreground cursor-pointer px-4 py-3 text-sm font-semibold select-none">
            API reference
          </summary>
          <div className="border-fd-border prose prose-sm dark:prose-invert max-w-none border-t px-4 py-4 [&>h2:first-child]:mt-0">
            {children}
          </div>
        </details>
      );
    default:
      return <section className="mt-8">{children}</section>;
  }
}

function Example({ children }: { children?: ReactNode }) {
  return (
    <article className="component-example prose prose-sm dark:prose-invert border-fd-border bg-fd-card max-w-none min-w-0 rounded-xl border p-4 [&>*:last-child]:mb-0 [&>h3:first-child]:mt-0">
      {children}
    </article>
  );
}

function ApiComposition({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

const COMPONENT_MDX = getMDXComponents({
  Section,
  Example,
  ApiComposition,
});

function Content({ slug, path, title, description }: ComponentPageData) {
  const page = docs.getPage(path);
  if (!page) throw new Error(`unknown component page: ${path}`);
  use(page.load());
  const MDX = page.body;
  const component = getComponentBySlug(slug);
  if (!component) throw new Error(`unknown component: ${slug}`);

  const nshHref = component.nshElement ? nshElementUrl(component.nshElement) : undefined;
  const shadcnHref = component.shadcn ? shadcnUrl(component.shadcn) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] gap-8 px-4 py-6 sm:px-6">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
          <ComponentSidebar current={slug} />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <ComponentSelect current={slug} />
        <ComponentBreadcrumb kind={component.kind} title={title} />
        <header>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-fd-foreground text-3xl font-semibold tracking-tight">{title}</h1>
            <span className="bg-fd-secondary text-fd-secondary-foreground inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium">
              {KIND_LABELS[component.kind]}
            </span>
            {nshHref ? <DocLink href={nshHref}>NSH</DocLink> : null}
            {shadcnHref ? <DocLink href={shadcnHref}>shadcn/ui</DocLink> : null}
          </div>
          <p className="text-fd-muted-foreground mt-2 max-w-2xl text-base">{description}</p>
          <div className="mt-4 max-w-xl">
            <CommandBlock code={`npx shadcn-nsh@latest add ${slug}`} />
          </div>
        </header>

        <div className="mt-6">
          <PlayerPanel name={slug} />
        </div>

        <div className="mt-2">
          <MDX components={COMPONENT_MDX} />
        </div>

        <div className="mt-8 flex flex-col gap-8">
          <p className="text-sm">
            <a
              href={`${EDIT_BASE}apps/website/content/docs/components/${slug}.md`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Edit this page on GitHub
            </a>
          </p>
          <RelatedComponents slugs={component.related} />
          <ComponentPager slug={slug} />
        </div>
      </div>
    </div>
  );
}

function Page() {
  const data = Route.useLoaderData() as ComponentPageData;
  return (
    <SiteShell>
      <Suspense fallback={null}>
        <Content {...data} />
      </Suspense>
    </SiteShell>
  );
}

function DocLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-fd-secondary text-fd-secondary-foreground hover:bg-fd-accent inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-medium no-underline"
    >
      {children}
      <ArrowUpRight aria-hidden="true" className="size-3" />
    </a>
  );
}
