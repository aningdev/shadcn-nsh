import { createFileRoute } from "@tanstack/react-router";
import { createFromSource } from "fumadocs-core/search/server";

import { source } from "@/lib/source";

/**
 * The search index, built at prerender time: a static site has no search server, so the route is
 * answered once by the build and shipped as `api/search` (`vite.config.ts` prerenders it).
 * The default language splits words with `Intl.Segmenter`, whose rules differ between the build and
 * a reader's browser (`registry:build` is one word or two); the English one splits by character.
 */
const server = createFromSource(source, { language: "english" });

export const Route = createFileRoute("/api/search")({
  server: {
    handlers: {
      GET: () => server.staticGET(),
    },
  },
});
