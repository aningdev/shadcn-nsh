import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { CommandBlock } from "@/components/fd/command-block";
import { ShowcaseFrame } from "@/components/fd/showcase-frame";
import { SiteShell } from "@/components/fd/site-shell";
import { ThemeCardGrid } from "@/components/fd/theme-cards";
import { REPO_URL, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/layout.shared";

import { PRESET_PALETTES } from "../../../showcase/lib/palettes";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [{ title: SITE_TITLE }, { name: "description", content: SITE_DESCRIPTION }],
  }),
});

/** The release this site documents: its apps are named for its version. */
const RELEASE_DOWNLOAD_URL = `${REPO_URL}/releases/download/v${import.meta.env.DOCS_VERSION}`;
const SHOWCASE_APP = `shadcn-nsh-Showcase-${import.meta.env.DOCS_VERSION}`;

function Capability({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-fd-border bg-fd-card rounded-2xl border p-5">
      <h3 className="text-fd-foreground text-base font-semibold tracking-tight">{title}</h3>
      <p className="text-fd-muted-foreground mt-2 text-sm leading-6">{children}</p>
    </div>
  );
}

function DownloadItem({ name, status, href }: { name: string; status?: "later"; href?: string }) {
  const body = (
    <>
      <span className="text-fd-foreground text-sm font-medium">{name}</span>
      {status ? (
        <span className="bg-fd-secondary text-fd-secondary-foreground rounded-full px-2 py-0.5 text-xs">
          {status}
        </span>
      ) : null}
    </>
  );
  const className =
    "border-fd-border bg-fd-card flex items-center justify-between gap-3 rounded-xl border px-4 py-3";
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} hover:bg-fd-accent/40 transition-colors`}
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  );
}

function Home() {
  return (
    <SiteShell>
      <section className="home-hero text-[var(--brand-ink-dark)]">
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
          <img src="/brand/mark-dark.svg" alt="" className="h-12 w-12" />
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Styled UI for Native Shell, owned by your app.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-balance text-[color-mix(in_oklab,var(--brand-ink-dark)_72%,transparent)] sm:text-lg">
            One command starts an app for desktop, mobile and the web, with themeable components
            copied in as your own source.
          </p>
          <div className="mt-7 w-full max-w-md text-left">
            <CommandBlock code="npx shadcn-nsh@latest create my-app" className="hero-command" />
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/components"
              className="inline-flex h-9 items-center rounded-lg bg-[var(--brand-citrus)] px-4 text-sm font-semibold text-[var(--brand-ink)] no-underline transition-opacity hover:opacity-90"
            >
              Browse components
            </Link>
            <Link
              to="/docs/$"
              params={{ _splat: "getting-started" }}
              className="inline-flex h-9 items-center rounded-lg border border-[color-mix(in_oklab,var(--brand-ink-dark)_24%,transparent)] px-4 text-sm font-medium text-[var(--brand-ink-dark)] no-underline transition-colors hover:bg-[color-mix(in_oklab,var(--brand-ink-dark)_10%,transparent)]"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6">
        <div className="mb-5 max-w-2xl">
          <h2 className="text-fd-foreground text-2xl font-semibold tracking-tight">
            See it running
          </h2>
          <p className="text-fd-muted-foreground mt-2 text-sm leading-6">
            The showcase app is the library in a full shell. It loads as you scroll to it.
          </p>
        </div>
        <ShowcaseFrame />
        <div className="mt-6 grid grid-cols-1 items-center gap-4 md:grid-cols-2">
          <p className="text-fd-muted-foreground text-sm leading-6">
            Start your own project from this app, with every scene's source to keep or delete.{" "}
            <Link
              to="/docs/$"
              params={{ _splat: "templates" }}
              hash="the-showcase-template"
              className="text-fd-foreground underline underline-offset-2"
            >
              About the showcase template
            </Link>
          </p>
          <CommandBlock code="npx shadcn-nsh@latest create my-showcase -t showcase" />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-14 sm:px-6">
        <div className="mb-5 max-w-2xl">
          <h2 className="text-fd-foreground text-2xl font-semibold tracking-tight">
            Built like shadcn, made for Native Shell
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Capability title="Copy-into-app">
            The CLI copies each component's source into your app, so you can read and change it.
          </Capability>
          <Capability title="Cross-platform">
            One TSX codebase draws native controls on desktop and mobile through nsh/base.
          </Capability>
          <Capability title="Built for AI">
            <a href="/llms.txt" className="text-fd-foreground underline underline-offset-2">
              llms.txt
            </a>{" "}
            gives coding agents the component map; a dedicated skill is coming soon.
          </Capability>
        </div>
        <div className="border-fd-border bg-fd-card mt-4 rounded-2xl border p-5">
          <h3 className="text-fd-foreground text-base font-semibold tracking-tight">Multi-theme</h3>
          <p className="text-fd-muted-foreground mt-2 max-w-2xl text-sm leading-6">
            Every palette ships as a token set, so the same component follows the theme's colors,
            radius, surfaces and motion.
          </p>
          <div className="mt-5">
            <ThemeCardGrid tier="core" columns="three" />
            <p className="text-fd-muted-foreground mt-4 text-sm">
              <a
                href="/docs/themes#style-presets"
                className="text-fd-foreground underline underline-offset-2"
              >
                {PRESET_PALETTES.length} style presets
              </a>{" "}
              carry looks from other component libraries.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-16 sm:px-6">
        <div className="mb-4 max-w-2xl">
          <h2 className="text-fd-foreground text-2xl font-semibold tracking-tight">Download</h2>
          <p className="text-fd-muted-foreground mt-2 text-sm leading-6">
            The showcase app, packaged for desktop and Android. Links go to the GitHub Release of
            the version these docs describe.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DownloadItem
            name="macOS"
            href={`${RELEASE_DOWNLOAD_URL}/${SHOWCASE_APP}-macos-aarch64.tar.gz`}
          />
          <DownloadItem
            name="Windows"
            href={`${RELEASE_DOWNLOAD_URL}/${SHOWCASE_APP}-windows-x86_64.zip`}
          />
          <DownloadItem
            name="Linux"
            href={`${RELEASE_DOWNLOAD_URL}/${SHOWCASE_APP}-linux-x86_64.tar.gz`}
          />
          <DownloadItem
            name="Android"
            href={`${RELEASE_DOWNLOAD_URL}/${SHOWCASE_APP}-android-aarch64.apk`}
          />
          <DownloadItem name="iOS" status="later" />
        </div>
        <p className="text-fd-muted-foreground mt-3 text-xs leading-5">
          macOS: the app is unsigned. On first launch, open System Settings › Privacy & Security and
          click "Open Anyway".
        </p>
      </section>
    </SiteShell>
  );
}
