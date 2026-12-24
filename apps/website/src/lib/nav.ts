import { PALETTES } from "../../../showcase/lib/palettes";

/** The sidebar sections, in the order they appear and the pager walks them. */
export const SIDEBAR_GROUPS = [
  { id: "start", title: "Get started" },
  { id: "how", title: "How it works" },
  { id: "theming", title: "Theming" },
  { id: "reference", title: "Reference" },
] as const;

export type SidebarGroupId = (typeof SIDEBAR_GROUPS)[number]["id"];

export type SidebarPage = {
  /** Route, e.g. `/docs/getting-started`. */
  route: string;
  title: string;
  group: SidebarGroupId;
  /** Route of the page this one is listed under. The sidebar folds those pages beneath it. */
  parent?: string;
};

/**
 * Flat docs pages in sidebar / pager order. Component pages live at `/components`.
 */
export const SIDEBAR_PAGES: SidebarPage[] = [
  {
    route: "/docs/getting-started",
    title: "Getting started",
    group: "start",
  },
  {
    route: "/docs/templates",
    title: "Templates",
    group: "start",
  },
  {
    route: "/docs/architecture",
    title: "Architecture",
    group: "how",
  },
  // The overview and each theme page are `.mdx`. A theme page's headings are markdown, so they
  // land in the table of contents; the rows are still drawn from the palette list.
  {
    route: "/docs/themes",
    title: "Themes",
    group: "theming",
  },
  ...PALETTES.map((palette) => ({
    route: `/docs/themes/${palette.id}`,
    title: palette.label,
    group: "theming" as const,
    parent: "/docs/themes",
  })),
  {
    route: "/docs/customizing",
    title: "Customizing",
    group: "theming",
  },
  {
    route: "/docs/cli",
    title: "CLI",
    group: "reference",
  },
  {
    route: "/docs/theme",
    title: "Theme specification",
    group: "reference",
  },
  {
    route: "/docs/icons",
    title: "Icons",
    group: "reference",
  },
];
