"use client";

/**
 * The Theme Studio app running in a frame: the packaged `apps/studio` (built by `docs:demos`
 * into `public/studio-app/`). Desktop | Phone and Open in new tab sit over the frame; the app reloads
 * when the idiom changes, and the site's theme rides in `?theme=` and later messages, as on the
 * showcase frame.
 */
import { useEffect, useRef, useState } from "react";

import { siteTheme, ToggleGroup, withParam } from "@/components/fd/demo-panel";
import { CONTROL_FOCUS } from "@/components/fd/toolbar";
import { sitePath } from "@/lib/base";

/** The app's packaged page, under the site's own origin and base (`build-demos.ts`). */
const APP_HREF = sitePath("/studio-app/index.html");

const LAYOUTS = {
  desktop: { width: undefined, idiom: "desktop" },
  phone: { width: 390, idiom: "phone" },
} as const;
type Layout = keyof typeof LAYOUTS;

const FRAME_HEIGHT = 760;

export function StudioFrame() {
  const [layout, setLayout] = useState<Layout>("desktop");
  const [src, setSrc] = useState<string>();
  const frame = useRef<HTMLIFrameElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    loaded.current = false;
    const href = withParam(APP_HREF, "idiom", LAYOUTS[layout].idiom);
    setSrc(withParam(href, "theme", siteTheme()));
  }, [layout]);

  useEffect(() => {
    const apply = () => {
      const theme = siteTheme();
      const running = frame.current;
      if (running?.dataset.theme === theme) return;
      if (running && loaded.current) {
        running.contentWindow?.postMessage({ theme }, window.location.origin);
      } else {
        setSrc((current) => (current ? withParam(current, "theme", theme) : current));
      }
      if (running) running.dataset.theme = theme;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const { width } = LAYOUTS[layout];

  return (
    <div className="not-prose border-fd-border bg-fd-card/30 flex flex-col gap-3 rounded-2xl border p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          label="Layout"
          role="radiogroup"
          options={[
            { value: "desktop", label: "Desktop" },
            { value: "phone", label: "Phone" },
          ]}
          value={layout}
          onChange={setLayout}
        />
        <a
          href={src ?? APP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className={`bg-fd-primary text-fd-primary-foreground inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-opacity hover:opacity-90 ${CONTROL_FOCUS}`}
        >
          Open in new tab <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div
        className={`border-fd-border overflow-hidden rounded-xl border shadow-sm ${
          width
            ? "bg-fd-muted/45 bg-[radial-gradient(color-mix(in_oklab,var(--color-fd-foreground)_10%,transparent)_1px,transparent_1px)] [background-size:16px_16px] p-4 sm:p-6"
            : "bg-fd-card"
        }`}
      >
        <iframe
          ref={frame}
          src={src}
          title="The shadcn-nsh Theme Studio app"
          loading="lazy"
          width={width}
          onLoad={() => {
            loaded.current = true;
            if (frame.current) frame.current.dataset.theme = siteTheme();
          }}
          className={`mx-auto block max-w-full bg-transparent ${width ? "border-fd-border/80 rounded-xl border shadow-sm" : "w-full border-0"}`}
          style={{ height: FRAME_HEIGHT }}
        />
      </div>
    </div>
  );
}
