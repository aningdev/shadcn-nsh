"use client";

import { FullSearchTrigger, SearchTrigger } from "fumadocs-ui/layouts/shared/slots/search-trigger";

/** The header's search entry: an icon on phones, a labelled button with its shortcut on larger screens. */
export function SiteSearch() {
  return (
    <>
      <SearchTrigger
        hideIfDisabled
        className="border-fd-border size-8 shrink-0 rounded-lg border md:hidden"
      />
      <FullSearchTrigger hideIfDisabled className="h-8 shrink-0 max-md:hidden" />
    </>
  );
}
