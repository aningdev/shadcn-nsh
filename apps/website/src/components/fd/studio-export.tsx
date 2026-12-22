"use client";

/**
 * The Theme Studio's export: the studio app writes its configuration under
 * `nsh:<the app's id>:config`, and this reads the same origin's storage, updates on `storage`
 * events, and turns it into the sparse `defineTheme` source with `toSource` from
 * `apps/studio/lib/config.ts`. The code block is Fumadocs' highlighted block, loaded in the browser.
 */
import { type ComponentProps, type ComponentType, useEffect, useState } from "react";

import { CONTROL_FOCUS } from "@/components/fd/toolbar";

import { defaultConfig, parseConfig, toSource } from "../../../../studio/lib/config";
import studio from "../../../../studio/nsh.json";

/** Where the studio app's `Storage` keeps its configuration. */
const CONFIG_STORAGE_KEY = `nsh:${studio.id}:config`;

function readSource(): string {
  try {
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (stored !== null) return toSource(parseConfig(JSON.parse(stored)));
  } catch {}
  return toSource(defaultConfig());
}

export function StudioExport() {
  const [source, setSource] = useState<string>(() => toSource(defaultConfig()));
  const [copied, setCopied] = useState(false);
  const [CodeBlock, setCodeBlock] = useState<
    ComponentType<{
      lang: string;
      code: string;
      codeblock?: ComponentProps<"figure"> & { viewportProps?: ComponentProps<"div"> };
    }>
  >();

  useEffect(() => {
    const update = () => setSource(readSource());
    update();
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === CONFIG_STORAGE_KEY) update();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (CodeBlock) return;
    if (!import.meta.env.SSR) {
      import("fumadocs-ui/components/dynamic-codeblock").then((module) =>
        setCodeBlock(() => module.DynamicCodeBlock),
      );
    }
  }, [CodeBlock]);

  return (
    <div className="not-prose border-fd-border bg-fd-card text-fd-card-foreground flex flex-col gap-3 rounded-xl border p-3 sm:p-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="text-base font-medium">Export</h2>
        <button
          type="button"
          className={`text-fd-foreground hover:bg-fd-accent shrink-0 rounded-md px-2.5 py-1 text-xs font-medium ${CONTROL_FOCUS}`}
          onClick={() => {
            void navigator.clipboard.writeText(source).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            });
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {CodeBlock ? (
        <CodeBlock lang="tsx" code={source} codeblock={{ className: "my-0" }} />
      ) : (
        <pre className="overflow-auto p-3 font-mono text-xs leading-relaxed">
          <code>{source}</code>
        </pre>
      )}
    </div>
  );
}
