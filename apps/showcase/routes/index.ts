import {
  Activity,
  Anchor,
  AppWindow,
  Bell,
  Blend,
  Brush,
  Calendar,
  ChartCandlestick,
  ChartLine,
  ChevronsDownUp,
  ChevronsRight,
  ChevronsUpDown,
  CircleDot,
  CircleUser,
  Code,
  Columns2,
  Columns3,
  Combine,
  Command,
  Component,
  Cpu,
  Database,
  Download,
  FileDiff,
  FileText,
  FolderOpen,
  FolderTree,
  GalleryHorizontal,
  Globe,
  Hand,
  Hash,
  Image,
  Images,
  Inbox,
  Info,
  Keyboard,
  KeyRound,
  Layers,
  LayoutDashboard,
  Link,
  Link2,
  List,
  Menu,
  MessagesSquare,
  MousePointer2,
  MousePointerClick,
  MoveHorizontal,
  Orbit,
  Palette,
  PanelRight,
  PanelTop,
  PanelTopClose,
  PenLine,
  Pipette,
  ScrollText,
  SlidersHorizontal,
  Smile,
  Sparkles,
  SquareCheck,
  SquareTerminal,
  SwatchBook,
  Table,
  Terminal,
  TextCursorInput,
  ToggleLeft,
  ToggleRight,
  Type,
  UnfoldVertical,
  Video,
  Wind,
  Wrench,
} from "lucide";

import { type DemoEntry, lazy } from "../components/lazy";

// The Apps group: The apps built on NSH, with this library's components.

/** The Apps demos: the Dashboard first, then NSH Gallery's in its order. */
export const apps: DemoEntry[] = [
  {
    name: "Dashboard",
    detail:
      "Northwind store back office: KPIs, revenue and orders, an editable product, team and support cards",
    icon: LayoutDashboard,
    screen: lazy(() => import("./apps/dashboard").then((m) => m.DashboardDemo)),
  },
  {
    name: "Stocks",
    detail: "A live watchlist and a stock: candles, depth, the tape, a tick every 50 ms",
    icon: ChartCandlestick,
    screen: lazy(() => import("./apps/stocks").then((m) => m.StocksDemo)),
  },
  {
    name: "AI Chat",
    detail: "Local Claude / Codex, streaming replies, web simulation",
    icon: MessagesSquare,
    screen: lazy(() => import("./apps/chat").then((m) => m.ChatDemo)),
  },
  {
    name: "Photos",
    detail: "A long recycled list: images, pull to refresh, paging",
    icon: Images,
    screen: lazy(() => import("./apps/photos").then((m) => m.PhotosDemo)),
  },
  {
    name: "Block editor",
    detail:
      "A Notion-style document: a / menu of blocks, a handle on each block to add, drag and turn it into another, a toolbar over the selection",
    icon: PenLine,
    screen: lazy(() => import("./apps/block-editor").then((m) => m.BlockEditorDemo)),
  },
];

// The Primitives group: `nsh`'s primitives, under this library's theme.

/** The Primitives demos, in NSH Gallery's order. */
export const primitives: DemoEntry[] = [
  {
    name: "Text",
    detail: "Fonts, spans, inline views and images, decorations, truncation, languages",
    icon: Type,
    screen: lazy(() => import("./primitives/text").then((m) => m.TextDemo)),
  },
  {
    name: "Image",
    detail: "Resize modes, tint, GIF / WebP, placeholders, blur, fade",
    icon: Image,
    screen: lazy(() => import("./primitives/image").then((m) => m.ImageDemo)),
  },
  {
    name: "Scroll",
    detail: "Paging, snapping, zoom, scroll events, prepending, keyboard taps",
    icon: ScrollText,
    screen: lazy(() => import("./primitives/scroll").then((m) => m.ScrollDemo)),
  },
  {
    name: "List",
    detail: "Columns, sticky sections, a chat, horizontal lists",
    icon: List,
    screen: lazy(() => import("./primitives/list").then((m) => m.ListDemo)),
  },
  {
    name: "Canvas",
    detail: "2D context: paths, gradients, text, images, native animation",
    icon: Brush,
    screen: lazy(() => import("./primitives/canvas").then((m) => m.CanvasDemo)),
  },
  {
    name: "Shader",
    detail: "WGSL shaders on the GPU: noise, gradients, animated uniforms",
    icon: Sparkles,
    screen: lazy(() => import("./primitives/shader").then((m) => m.ShaderDemo)),
  },
  {
    name: "WebView",
    detail: "Inline HTML with messages both ways, a web site and its navigation",
    icon: Globe,
    screen: lazy(() => import("./primitives/web-view").then((m) => m.WebViewDemo)),
  },
  {
    name: "Video",
    detail: "A player: play, seek, volume and what it reports",
    icon: Video,
    screen: lazy(() => import("./primitives/video").then((m) => m.VideoDemo)),
  },
];

// The Actions group: what starts work — a button, a link, a toggle, a bar of tools, a command.
// The details are NSH Gallery's; the screens are ours, built as this library's parts.

/** The Actions demos, in the index's order. */
export const actions: DemoEntry[] = [
  {
    name: "Button",
    detail: "Kinds and sizes, icon buttons, work in progress, disabled with its reason",
    icon: MousePointerClick,
    screen: lazy(() => import("./actions/button").then((m) => m.ButtonDemo)),
  },
  {
    name: "Link",
    detail: "Links in a paragraph, a navigation the app routes, sites outside the app",
    icon: Link,
    screen: lazy(() => import("./actions/link").then((m) => m.LinkDemo)),
  },
  {
    name: "Toggle",
    detail: "A text toolbar, a segmented view switcher, a favorite star, a locked group",
    icon: ToggleLeft,
    screen: lazy(() => import("./actions/toggle").then((m) => m.ToggleDemo)),
  },
  {
    name: "Toolbar",
    detail:
      "A text editor's formatting bar, a media player's transport, a vertical tool palette, a locked review bar",
    icon: Wrench,
    screen: lazy(() => import("./actions/toolbar").then((m) => m.ToolbarDemo)),
  },
  {
    name: "Command",
    detail:
      "A mod+k palette in a dialog, an inline menu, 5 000 files that filter at every keystroke, a search the server answers",
    icon: Command,
    screen: lazy(() => import("./actions/command").then((m) => m.CommandDemo)),
  },
];

// The Inputs group: what the user answers a question with — typed, picked, slid, chosen.

/** The Inputs demos, in the index's order. */
export const inputs: DemoEntry[] = [
  {
    name: "Input",
    detail: "Live validation, passwords, search, input groups, the keyboard over the content",
    icon: TextCursorInput,
    screen: lazy(() => import("./inputs/input").then((m) => m.InputDemo)),
  },
  {
    name: "NumberInput",
    detail: "Quantities typed or stepped, within a range, in steps",
    icon: Hash,
    screen: lazy(() => import("./inputs/number-input").then((m) => m.NumberInputDemo)),
  },
  {
    name: "OtpInput",
    detail: "A one-time code typed into one field, pasted or filled by the system",
    icon: KeyRound,
    screen: lazy(() => import("./inputs/otp-input").then((m) => m.OtpInputDemo)),
  },
  {
    name: "Checkbox",
    detail: "A filter with “Select all”, a checklist, consent, choice cards, sizes",
    icon: SquareCheck,
    screen: lazy(() => import("./inputs/checkbox").then((m) => m.CheckboxDemo)),
  },
  {
    name: "Radio",
    detail: "Plans, delivery options as cards, a reading preference",
    icon: CircleDot,
    screen: lazy(() => import("./inputs/radio").then((m) => m.RadioDemo)),
  },
  {
    name: "Switch",
    detail: "Settings that take effect at once, one that needs another on",
    icon: ToggleRight,
    screen: lazy(() => import("./inputs/switch").then((m) => m.SwitchDemo)),
  },
  {
    name: "ShortcutInput",
    detail: "A keystroke recorded into a field, with a conflict named by its Field error",
    icon: Keyboard,
    screen: lazy(() => import("./inputs/shortcut-input").then((m) => m.ShortcutInputDemo)),
  },
  {
    name: "Slider",
    detail: "A level and a price range the app owns",
    icon: SlidersHorizontal,
    screen: lazy(() => import("./inputs/slider").then((m) => m.SliderDemo)),
  },
  {
    name: "Select",
    detail: "A sort order, fonts in sections with search, a disabled language",
    icon: ChevronsUpDown,
    screen: lazy(() => import("./inputs/select").then((m) => m.SelectDemo)),
  },
  {
    name: "Combobox",
    detail: "Topics picked several at once with search, a reviewer picked alone",
    icon: Combine,
    screen: lazy(() => import("./inputs/combobox").then((m) => m.ComboboxDemo)),
  },
  {
    name: "DatePicker",
    detail: "A due date on weekdays, a trip's range with presets, a meeting's day and time",
    icon: Calendar,
    screen: lazy(() => import("./inputs/date-picker").then((m) => m.DatePickerDemo)),
  },
  {
    name: "ColorPicker",
    detail: "An area, sliders of RGB, HSL, HSB or OKLCH, a field and swatches",
    icon: Pipette,
    screen: lazy(() => import("./inputs/color-picker").then((m) => m.ColorPickerDemo)),
  },
  {
    name: "EmojiPicker",
    detail:
      "A composer's emoji button and a message's reactions: search, skin tones, every group, recent ones first",
    icon: Smile,
    screen: lazy(() => import("./inputs/emoji-picker").then((m) => m.EmojiPickerDemo)),
  },
];

// The Navigation group: what moves the user between places — a stack, tabs, pages, trees.

/** The Navigation demos, in the index's order. */
export const navigation: DemoEntry[] = [
  {
    name: "NavStack",
    detail: "Header options, modals, the back button, safe areas",
    icon: Layers,
    screen: lazy(() => import("./navigation/nav-stack").then((m) => m.NavStackDemo)),
  },
  {
    name: "SplitView",
    detail:
      "Mailboxes, messages and a message in columns: a navigation column that hides, one column at a time on a phone, each column's pages kept",
    icon: Columns3,
    screen: lazy(() => import("./navigation/split-view").then((m) => m.SplitViewDemo)),
  },
  {
    name: "Tabs",
    detail: "A section switcher, a disabled tab",
    icon: PanelTop,
    screen: lazy(() => import("./navigation/tabs").then((m) => m.TabsDemo)),
  },
  {
    name: "Pagination",
    detail:
      "Search results with a count, a table footer with its page size, a compact pager, ten thousand pages with jump menus",
    icon: ChevronsRight,
    screen: lazy(() => import("./navigation/pagination").then((m) => m.PaginationDemo)),
  },
  {
    name: "Accordion",
    detail:
      "An FAQ one answer at a time, settings sections open together, controls and an accordion inside",
    icon: ChevronsDownUp,
    screen: lazy(() => import("./navigation/accordion").then((m) => m.AccordionDemo)),
  },
  {
    name: "Collapsible",
    detail: "Storage and advanced settings under their summaries",
    icon: UnfoldVertical,
    screen: lazy(() => import("./navigation/collapsible").then((m) => m.CollapsibleDemo)),
  },
  {
    name: "Carousel",
    detail:
      "An onboarding stepped by its buttons, a product's photos with thumbnails, banners that roll on, cards three to a view, a ticker",
    icon: GalleryHorizontal,
    screen: lazy(() => import("./navigation/carousel").then((m) => m.CarouselDemo)),
  },
  {
    name: "Tree",
    detail: "A project explorer, a settings tree, 10 100 items that stay fast, a read-only outline",
    icon: FolderTree,
    screen: lazy(() => import("./navigation/tree").then((m) => m.TreeDemo)),
  },
];

// The Overlays group: what stands over the page for a moment — popovers, menus, tips, toasts.

/** The Overlays demos, in the index's order. */
export const overlays: DemoEntry[] = [
  {
    name: "Popover",
    detail: "A panel anchored to its trigger; a press outside, Escape or back closes it",
    icon: AppWindow,
    screen: lazy(() => import("./overlays/popover").then((m) => m.PopoverDemo)),
  },
  {
    name: "HoverCard",
    detail:
      "People behind mentions, a link preview, a live stock quote, the delays tried, a card pinned open",
    icon: MousePointer2,
    screen: lazy(() => import("./overlays/hover-card").then((m) => m.HoverCardDemo)),
  },
  {
    name: "Menu",
    detail: "A menu bar, submenus, checkable items, context menus on rows, a scrolling menu",
    icon: Menu,
    screen: lazy(() => import("./overlays/menu").then((m) => m.MenuDemo)),
  },
  {
    name: "Tooltip",
    detail: "A label while the pointer rests on an element, or pinned by the app",
    icon: Info,
    screen: lazy(() => import("./overlays/tooltip").then((m) => m.TooltipDemo)),
  },
  {
    name: "Sheet",
    detail: "A panel at an edge, over a backdrop; a swipe, the backdrop, Escape or back closes it",
    icon: PanelRight,
    screen: lazy(() => import("./overlays/sheet").then((m) => m.SheetDemo)),
  },
  {
    name: "Toast",
    detail: "Notes that close by themselves, by their action, back or a swipe",
    icon: Bell,
    screen: lazy(() => import("./overlays/toast").then((m) => m.ToastDemo)),
  },
];

// The Data group: what shows the app's material — people, progress, tables, charts, diffs.

/** The Data demos, in the index's order. */
export const data: DemoEntry[] = [
  {
    name: "Avatar",
    detail:
      "A team with presence dots, a stacked group and its overflow, a comment thread, a profile, pictures that fail or load slowly",
    icon: CircleUser,
    screen: lazy(() => import("./data/avatar").then((m) => m.AvatarDemo)),
  },
  {
    name: "Progress",
    detail: "A transfer the app drives, one of unknown size, and meters on scales of their own",
    icon: Activity,
    screen: lazy(() => import("./data/progress").then((m) => m.ProgressDemo)),
  },
  {
    name: "DataTable",
    detail:
      "A million stocks of sixty columns, their quotes ticking every 33 ms, fixed columns, sorting, selection, resized and moved columns",
    icon: Table,
    screen: lazy(() => import("./data/data-table").then((m) => m.DataTableDemo)),
  },
  {
    name: "Plot",
    detail:
      "A live price, an order book's depth, a drawdown, capacity rings, a donut, bars, a profit bridge, a funnel, candles, risk-return bubbles, price targets, dual-axis charts and treemaps",
    icon: ChartLine,
    screen: lazy(() => import("./data/plot").then((m) => m.PlotDemo)),
  },
  {
    name: "DiffView",
    detail: "Two texts side by side or unified, changes navigated, reverted and kept, a patch",
    icon: FileDiff,
    screen: lazy(() => import("./data/diff-view").then((m) => m.DiffViewDemo)),
  },
];

// The Documents and workspaces group: what holds a document or a working surface.

/** The Documents and workspaces demos, in the index's order. */
export const documents: DemoEntry[] = [
  {
    name: "TextView",
    detail: "Markdown and HTML documents, extensions, streaming replies",
    icon: FileText,
    screen: lazy(() => import("./documents/text-view").then((m) => m.TextViewDemo)),
  },
  {
    name: "Editor",
    detail:
      "Code with highlighting, several carets, folding, find and replace, a language server: diagnostics, hover, definitions, completion",
    icon: Code,
    screen: lazy(() => import("./documents/editor").then((m) => m.EditorDemo)),
  },
  {
    name: "RichEditor",
    detail:
      "A document editor on Tiptap's extensions: lists, links, tables, Markdown shortcuts, undo and redo, stock tags and cards as node views",
    icon: PenLine,
    screen: lazy(() => import("./documents/rich-editor").then((m) => m.RichEditorDemo)),
  },
  {
    name: "Terminal",
    detail: "A shell's colors, a progress bar redrawn in place, the keys typed sent back",
    icon: Terminal,
    screen: lazy(() => import("./documents/terminal").then((m) => m.TerminalDemo)),
  },
  {
    name: "Dock",
    detail:
      "A workspace of tabs dragged between groups and docks, split, closed, zoomed and resized",
    icon: Columns2,
    screen: lazy(() => import("./documents/dock").then((m) => m.DockDemo)),
  },
  {
    name: "Resizable",
    detail: "Panels resized by dragging the lines between them, within their ranges",
    icon: MoveHorizontal,
    screen: lazy(() => import("./documents/resizable").then((m) => m.ResizableDemo)),
  },
];

// The Styling group: Styles, Tailwind classes and patterns, in this library's theme.

/** The Styling demos, in NSH Gallery's order. */
export const styling: DemoEntry[] = [
  {
    name: "Styles",
    detail: "Corners, borders, shadows, clipping, 3D transforms",
    icon: Palette,
    screen: lazy(() => import("./styling/styles").then((m) => m.StylesDemo)),
  },
  {
    name: "Tailwind",
    detail: 'class="…" resolved natively: variants, grid, shadows, motion',
    icon: Wind,
    screen: lazy(() => import("./styling/tailwind").then((m) => m.TailwindDemo)),
  },
  {
    name: "Patterns",
    detail: "Press feedback, a sheet, layout animation, input accessory, dialog options",
    icon: Component,
    screen: lazy(() => import("./styling/patterns").then((m) => m.PatternsDemo)),
  },
  {
    name: "Materials",
    detail: "The theme's layers over a picture, with dock intensities, and two small windows",
    icon: Blend,
    screen: lazy(() => import("./styling/materials").then((m) => m.MaterialsDemo)),
  },
  {
    name: "Theme Specimen",
    detail: "L1 paradigm, materials, and the theme-switch shader",
    icon: SwatchBook,
    screen: lazy(() => import("./styling/specimen").then((m) => m.SpecimenDemo)),
  },
];

// The Motion group: Animation, gestures and physics.

/** The Motion demos, in NSH Gallery's order. */
export const motion: DemoEntry[] = [
  {
    name: "Animations",
    detail: "Easing, sequence / parallel / stagger / loop, springs, interpolation",
    icon: Activity,
    screen: lazy(() => import("./motion/animations").then((m) => m.AnimationsDemo)),
  },
  {
    name: "Gestures",
    detail: "Pinch, rotate, press states, hit slop, pointer events",
    icon: Hand,
    screen: lazy(() => import("./motion/gestures").then((m) => m.GesturesDemo)),
  },
  {
    name: "Physics",
    detail: "Drags and springs on the UI thread",
    icon: Orbit,
    screen: lazy(() => import("./motion/physics").then((m) => m.PhysicsDemo)),
  },
  {
    name: "Collapsing header",
    detail: "A header that shrinks to a bar as the page scrolls, headings sticking below it",
    icon: PanelTopClose,
    screen: lazy(() => import("./motion/collapsing-header").then((m) => m.CollapsingHeaderDemo)),
  },
];

// The Platform group: The platform's APIs, behind this library's controls.

/** The Platform demos, in NSH Gallery's order. */
export const platform: DemoEntry[] = [
  {
    name: "System",
    detail: "Status bar, alerts, action sheets, environment, timers, fetch",
    icon: Cpu,
    screen: lazy(() => import("./platform/system").then((m) => m.SystemDemo)),
  },
  {
    name: "Storage",
    detail: "nsh/storage: a launch count, a note saved as you type, the stored keys",
    icon: Database,
    screen: lazy(() => import("./platform/storage").then((m) => m.StorageDemo)),
  },
  {
    name: "Updater",
    detail: "nsh/updater: ask for a newer version, download it, replace the app",
    icon: Download,
    screen: lazy(() => import("./platform/updater").then((m) => m.UpdaterDemo)),
  },
  {
    name: "Notifications",
    detail:
      "Asking for the permission, a notification shown, replaced and pressed, the badge on the app's icon",
    icon: Bell,
    screen: lazy(() => import("./platform/notifications").then((m) => m.NotificationsDemo)),
  },
  {
    name: "URL scheme",
    detail: "UrlScheme: nsh-gallery:// links that open the app",
    icon: Link2,
    screen: lazy(() => import("./platform/url-scheme").then((m) => m.UrlSchemeDemo)),
  },
  {
    name: "Windows",
    detail:
      "A writing app's windows: a floating inspector, preferences, a command palette, the document on its own",
    icon: AppWindow,
    screen: lazy(() => import("./platform/windows").then((m) => m.WindowsDemo)),
  },
  {
    name: "Dock menu",
    detail: "nsh/desktop: a menu on the Dock icon (macOS), with chosen items in the log",
    icon: Anchor,
    screen: lazy(() => import("./platform/dock-menu").then((m) => m.DockMenuDemo)),
  },
  {
    name: "File actions",
    detail: "nsh/desktop: openPath, revealPath and FileDialog.saveFile on a temporary sample file",
    icon: FolderOpen,
    screen: lazy(() => import("./platform/file-actions").then((m) => m.FileActionsDemo)),
  },
  {
    name: "Tray",
    detail: "nsh/desktop: an icon in the system tray with its tooltip, click and menu",
    icon: Inbox,
    screen: lazy(() => import("./platform/tray").then((m) => m.TrayDemo)),
  },
  {
    name: "Global shortcut",
    detail: "nsh/desktop: a keystroke heard whichever app has the keyboard",
    icon: Command,
    screen: lazy(() => import("./platform/global-shortcut").then((m) => m.GlobalShortcutDemo)),
  },
  {
    name: "Keyboard",
    detail: "Held arrows, modifier chords, capture bubbling and native Input ownership",
    icon: Keyboard,
    screen: lazy(() => import("./platform/keyboard").then((m) => m.KeyboardDemo)),
  },
  {
    name: "Standard APIs",
    detail: "Files, processes, TCP, WebSockets, buffers, crypto and utilities",
    icon: SquareTerminal,
    screen: lazy(() => import("./platform/standard-apis").then((m) => m.StandardApisDemo)),
  },
];

/** Every group of NSH Gallery, in its order: the apps, the primitives, the components by
 * purpose, styling, motion and the platform's APIs. */
export const groups: { title: string; demos: DemoEntry[] }[] = [
  { title: "Apps", demos: apps },
  { title: "Primitives", demos: primitives },
  { title: "Actions", demos: actions },
  { title: "Inputs", demos: inputs },
  { title: "Navigation", demos: navigation },
  { title: "Overlays", demos: overlays },
  { title: "Data", demos: data },
  { title: "Documents and workspaces", demos: documents },
  { title: "Styling", demos: styling },
  { title: "Motion", demos: motion },
  { title: "Platform", demos: platform },
];
