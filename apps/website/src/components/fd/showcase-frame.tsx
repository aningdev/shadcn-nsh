"use client";

/**
 * The showcase app running in a frame: the packaged `apps/showcase` (built by `docs:apps` into
 * `public/showcase/`). Clicking the placeholder mounts the frame, so the home page does not
 * download the NSH runtime or WASM until the visitor asks for it. The layout's idiom rides in
 * `?idiom=` and the site's theme rides in `?theme=`; later theme switches are posted to the
 * running frame, as the demo panels do.
 */
import { useEffect, useRef, useState } from "react";

import { siteTheme, ToggleGroup, withParam } from "@/components/fd/frame-controls";
import { CONTROL_FOCUS } from "@/components/fd/toolbar";

const APP_HREF = "/showcase/index.html";

const LAYOUTS = {
  desktop: { width: undefined, idiom: "desktop" },
  phone: { width: 390, idiom: "phone" },
} as const;
type Layout = keyof typeof LAYOUTS;

const FRAME_HEIGHT = 720;

export function ShowcaseFrame() {
  const [started, setStarted] = useState(false);
  const [layout, setLayout] = useState<Layout>("desktop");
  const [src, setSrc] = useState<string>();
  const frame = useRef<HTMLIFrameElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (!started) return;
    loaded.current = false;
    const href = withParam(APP_HREF, "idiom", LAYOUTS[layout].idiom);
    setSrc(withParam(href, "theme", siteTheme()));
  }, [layout, started]);

  // The page's theme: in the URL while the frame has not loaded, a message once it has.
  useEffect(() => {
    if (!started) return;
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
  }, [started]);

  const { width } = LAYOUTS[layout];

  return (
    <div className="not-prose border-fd-border bg-fd-card/30 flex flex-col gap-3 rounded-2xl border p-3 sm:p-4">
      {!started ? (
        <div className="border-fd-border bg-fd-muted/30 flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center sm:p-10">
          <img src="/brand/mark.svg" alt="" className="brand-for-light h-10 w-auto" />
          <img src="/brand/mark-dark.svg" alt="" className="brand-for-dark h-10 w-auto" />
          <div className="max-w-md">
            <p className="text-fd-foreground text-base font-semibold">See it running</p>
            <p className="text-fd-muted-foreground mt-1 text-sm leading-6">
              The showcase app loads on demand, so this page stays light until you open it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className={`bg-fd-primary text-fd-primary-foreground inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-opacity hover:opacity-90 ${CONTROL_FOCUS}`}
          >
            Run the showcase in your browser
          </button>
        </div>
      ) : (
        <>
          <p className="text-fd-muted-foreground text-sm">
            Interactive shell. Desktop and Phone reload the frame. Light and dark follow this site.
          </p>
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
              title="The shadcn-nsh showcase app"
              loading="lazy"
              width={width ?? "100%"}
              onLoad={() => {
                loaded.current = true;
                if (frame.current) frame.current.dataset.theme = siteTheme();
              }}
              className={`block bg-transparent ${
                width
                  ? "border-fd-border/80 mx-auto max-w-full rounded-xl border shadow-sm"
                  : "w-full border-0"
              }`}
              style={{ height: FRAME_HEIGHT }}
            />
          </div>
        </>
      )}
    </div>
  );
}
