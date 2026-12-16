import { createFileRoute } from "@tanstack/react-router";
import { HomeLayout } from "fumadocs-ui/layouts/home";

import { StudioExport } from "@/components/fd/studio-export";
import { StudioFrame } from "@/components/fd/studio-frame";
import { sitePath } from "@/lib/base";
import { baseOptions } from "@/lib/layout.shared";

export const Route = createFileRoute("/studio")({
  component: Studio,
  head: () => ({
    meta: [
      { title: "Theme Studio · shadcn-nsh" },
      {
        name: "description",
        content: "Tune a shadcn-nsh theme live and copy the defineTheme() source it generates.",
      },
    ],
  }),
});

function Studio() {
  return (
    <HomeLayout
      {...baseOptions()}
      links={[
        { text: "Get started", url: "/docs/getting-started" },
        { text: "Components", url: "/docs/components" },
        { text: "Themes", url: "/docs/themes" },
        { text: "Architecture", url: "/docs/architecture" },
      ]}
    >
      <main className="mx-auto flex w-full max-w-(--fd-layout-width) min-w-0 flex-col gap-6 px-4 py-10 md:px-8 md:py-14">
        <div className="flex max-w-3xl flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Theme Studio</h1>
          <p className="text-fd-muted-foreground">
            Change a base theme, seeds, colors, paradigm, and fonts — the preview updates live. Copy
            the generated <code>defineTheme</code> source below.
          </p>
        </div>
        <StudioFrame />
        <StudioExport />
        <p className="text-fd-muted-foreground max-w-3xl text-sm leading-6">
          Paste the copied source into <code>themes/custom.ts</code> and apply it with{" "}
          <code>selectTheme()</code>; see{" "}
          <a
            href={sitePath("/docs/customizing")}
            className="font-medium underline underline-offset-4"
          >
            Customizing
          </a>
          .
        </p>
      </main>
    </HomeLayout>
  );
}
