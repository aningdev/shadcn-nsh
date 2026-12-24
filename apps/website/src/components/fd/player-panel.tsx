"use client";

/**
 * A component page's demo panel, running the shared player (`/player/?demo=<id>`) in a frame:
 * Preview | Source, Phone | Desktop, Light | Dark (the site's theme), the demo palette and accent
 * color, and an "Open alone" link. The first load carries `?demo=` and `?theme=`; another component or
 * appearance is posted to the running frame, so moving between components keeps the player running.
 * A layout, palette or accent switch loads it again.
 */
import { useTheme } from "fumadocs-ui/provider/base";
import type { ComponentProps, ComponentType } from "react";
import { useEffect, useRef, useState } from "react";

import { siteTheme, ToggleGroup } from "@/components/fd/frame-controls";
import { AccentSwitch, PaletteSwitch } from "@/components/fd/palette-switch";
import { CONTROL_FOCUS } from "@/components/fd/toolbar";
import { onDemoThemeChange } from "@/lib/palette";

const LAYOUTS = {
  mobile: { width: 390, height: 640, idiom: "phone" },
  desktop: { width: undefined, height: 640, idiom: "desktop" },
} as const;
type Layout = keyof typeof LAYOUTS;

const LAYOUT_KEY = "nsh-demo-layout";
const PLAYER_HREF = "/player/";

const SOURCES = import.meta.glob("../../../demos/*.tsx", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

function savedLayout(): Layout {
  try {
    return localStorage.getItem(LAYOUT_KEY) === "desktop" ? "desktop" : "mobile";
  } catch {
    return "mobile";
  }
}

function playerHref(name: string, idiom: string, theme: "light" | "dark"): string {
  const params = new URLSearchParams({ demo: name, idiom, theme });
  return `${PLAYER_HREF}?${params.toString()}`;
}

export function PlayerPanel({ name }: { name: string }) {
  const [view, setView] = useState<"preview" | "source">("preview");
  const [source, setSource] = useState<string>();
  const [layout, setLayout] = useState<Layout>("mobile");
  const [src, setSrc] = useState<string>();
  const [openHref, setOpenHref] = useState(`/player/?demo=${encodeURIComponent(name)}`);
  const [reloads, setReloads] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const loaded = useRef(false);
  // The frame's window once its page takes `{ demo }` messages (`player-options.ts`).
  const listening = useRef<Window>(null);
  const demo = useRef(name);
  const { resolvedTheme, setTheme } = useTheme();
  const themeValue = resolvedTheme === "light" ? "light" : "dark";

  const chooseLayout = (next: Layout) => {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {}
  };

  const [CodeBlock, setCodeBlock] = useState<
    ComponentType<{
      lang: string;
      code: string;
      codeblock?: ComponentProps<"figure"> & { viewportProps?: ComponentProps<"div"> };
    }>
  >();
  useEffect(() => {
    if (view !== "source" || CodeBlock) return;
    if (!import.meta.env.SSR) {
      import("fumadocs-ui/components/dynamic-codeblock").then((module) =>
        setCodeBlock(() => module.DynamicCodeBlock),
      );
    }
  }, [view, CodeBlock]);

  useEffect(() => {
    if (view !== "source") return;
    const load = SOURCES[`../../../demos/${name}.tsx`];
    if (!load) return;
    let live = true;
    load().then((text) => {
      if (live) setSource(text);
    });
    return () => {
      live = false;
    };
  }, [view, name]);

  useEffect(() => setLayout(savedLayout()), []);

  useEffect(() => {
    loaded.current = false;
    setSrc(playerHref(demo.current, LAYOUTS[layout].idiom, siteTheme()));
  }, [layout]);

  // Another component: the running player changes demo. One still starting is told when it listens.
  useEffect(() => {
    demo.current = name;
    setOpenHref(playerHref(name, LAYOUTS[layout].idiom, siteTheme()));
    const running = frame.current?.contentWindow;
    if (running && running === listening.current) {
      running.postMessage({ demo: name }, window.location.origin);
    }
  }, [name, layout]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      const running = frame.current?.contentWindow;
      if (!running || event.source !== running || event.data?.player !== "ready") return;
      listening.current = running;
      running.postMessage({ demo: demo.current }, window.location.origin);
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  useEffect(
    () =>
      onDemoThemeChange(() => {
        loaded.current = false;
        setSrc((current) =>
          current ? playerHref(demo.current, LAYOUTS[layout].idiom, siteTheme()) : current,
        );
        setReloads((count) => count + 1);
      }),
    [layout],
  );

  // The page's theme: in the URL while the frame has not loaded, a message once it has.
  useEffect(() => {
    const apply = () => {
      const theme = siteTheme();
      const running = frame.current;
      if (running?.dataset.theme === theme) return;
      const next = playerHref(demo.current, LAYOUTS[layout].idiom, theme);
      if (running && loaded.current) {
        running.contentWindow?.postMessage({ theme }, window.location.origin);
        setOpenHref(next);
      } else {
        setSrc((current) => (current ? next : current));
        setOpenHref((current) => (current ? next : current));
      }
      if (running) running.dataset.theme = theme;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [layout]);

  const size = LAYOUTS[layout];
  const id = `demo-${name.replace(/[^a-z0-9_-]/gi, "-")}`;

  return (
    <div id={id} className="not-prose scroll-mt-15">
      <div className="bg-fd-background/90 border-fd-border sticky top-14 z-30 flex flex-wrap items-center gap-2 rounded-xl border p-2 backdrop-blur">
        <ToggleGroup
          label="View"
          role="tablist"
          options={[
            {
              value: "preview",
              label: "Preview",
              id: `${id}-tab-preview`,
              controls: `${id}-preview`,
            },
            { value: "source", label: "Source", id: `${id}-tab-source`, controls: `${id}-source` },
          ]}
          value={view}
          onChange={setView}
        />
        <ToggleGroup
          label="Layout"
          role="radiogroup"
          options={[
            { value: "mobile", label: "Phone" },
            { value: "desktop", label: "Desktop" },
          ]}
          value={layout}
          onChange={chooseLayout}
        />
        <ToggleGroup
          label="Theme"
          role="radiogroup"
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={themeValue}
          onChange={(next) => setTheme(next)}
        />
        <PaletteSwitch />
        <AccentSwitch />
        <a
          href={openHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`bg-fd-primary text-fd-primary-foreground ml-auto inline-flex h-8 items-center gap-1 rounded-lg px-3 text-sm font-medium transition-opacity hover:opacity-90 ${CONTROL_FOCUS}`}
        >
          Open alone <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="border-fd-border bg-fd-card mt-3 overflow-hidden rounded-xl border">
        <div
          role="tabpanel"
          id={`${id}-preview`}
          hidden={view !== "preview"}
          className="bg-fd-muted/45 overflow-auto bg-[radial-gradient(color-mix(in_oklab,var(--color-fd-foreground)_10%,transparent)_1px,transparent_1px)] [background-size:16px_16px] p-4 sm:p-6"
        >
          <iframe
            key={`${src}-${reloads}`}
            ref={frame}
            src={src}
            title={`Live demo: ${name}`}
            allow="clipboard-write"
            loading="lazy"
            width={size.width ?? "100%"}
            height={size.height}
            onLoad={() => {
              loaded.current = true;
              if (frame.current) frame.current.dataset.theme = siteTheme();
            }}
            className={`border-fd-border/80 block rounded-xl border bg-transparent shadow-sm ${
              size.width ? "mx-auto max-w-full" : "w-full"
            }`}
          />
        </div>
        <div role="tabpanel" id={`${id}-source`} hidden={view !== "source"} className="p-3">
          {source === undefined ? null : CodeBlock ? (
            <CodeBlock
              lang="tsx"
              code={source}
              codeblock={{
                className: "my-0",
                style: { height: size.height },
                viewportProps: { style: { height: "100%", maxHeight: "none" } },
              }}
            />
          ) : (
            <pre className="overflow-auto text-xs leading-relaxed" style={{ height: size.height }}>
              <code>{source}</code>
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
