// A split view: the columns, the column header and the sidebar button, in the theme's look, over
// `nsh/base`'s SplitView.

import type { JSX, TextStyle, ViewProps, ViewStyle } from "nsh";
import { computed, context, platform, split, Text, View } from "nsh";
import {
  NavPage as BaseNavPage,
  type NavPageProps as BaseNavPageProps,
  SplitView as BaseSplitView,
  TitleBar as BaseTitleBar,
  type ColumnVisibility,
  type SplitViewProps as BaseSplitViewProps,
} from "nsh/base";
import { titleBar } from "nsh/desktop";
import { t } from "nsh/i18n";

import {
  colors,
  contentHeaderSurface,
  font,
  header,
  stroke,
  surfaceBorderBottom,
  surfaceBorderWidth,
  terminal,
  windowContentSurface,
  resolveSurface,
  type ResolvedSurface,
} from "../theme";
import { IconButton, type IconButtonProps } from "./button";
import { PanelLeft } from "./lib/icons";
import { joinClass, lookClasses } from "./lib/look";
import { createControllable, inputSource, type ChangeDetails } from "./lib/state";
import { SurfaceFrame } from "./lib/surface";
import { WindowPaneContext } from "./nav-stack";
import { tooltipBubble } from "./tooltip";

export type { ColumnVisibility };

/** Which column a page or a header belongs to. */
export type SplitViewColumn = "sidebar" | "content" | "detail";

/** Every prop of `nsh/base`'s SplitView. `class` and `style` come after the look's. */
export type SplitViewProps = Omit<BaseSplitViewProps, "onColumnVisibilityChange"> & {
  /** Which columns show at first, while the app leaves `columnVisibility` out. A
   * `SplitViewTrigger` then changes it itself.
   * @default "automatic"
   */
  defaultColumnVisibility?: ColumnVisibility;
  /** The columns now, and `details`: `reason: "triggerPress"` when a `SplitViewTrigger` pressed it (it
   * commits here, so `cancel()` keeps the old columns), `"none"` when the split itself reported
   * the change. */
  onColumnVisibilityChange?: (columnVisibility: ColumnVisibility, details: ChangeDetails) => void;
};

/**
 * The columns. Every prop of `nsh/base`'s [`SplitView`](https://nsh.dev/elements/split-view) passes
 * through; `style` goes over the look's. `sidebar`, `content` and `detail` are each a
 * `NavStack`, as the platform expects — the column's look is the page inside that stack
 * (`SplitViewSidebar`, `SplitViewContent`, `SplitViewDetail`).
 */
export function SplitView(props: SplitViewProps) {
  const [, rest] = split(props, [
    "class",
    "style",
    "defaultColumnVisibility",
    "onColumnVisibilityChange",
  ]);
  const look = splitViewLook;
  // Whether the app passed a content column, without building it: a column's trigger asks while
  // that column is being built.
  const threeColumns = () => "content" in props;
  // The app's value while it gives one, the split's own otherwise: a trigger's press lands here.
  const visibility = createControllable<ColumnVisibility>({
    get value() {
      return props.columnVisibility ?? undefined;
    },
    defaultValue: props.defaultColumnVisibility ?? "automatic",
    onValueChange: (columnVisibility, details) =>
      props.onColumnVisibilityChange?.(columnVisibility, details),
  });
  const root = computed(() => lookClasses(look.root()));
  return (
    <SplitViewContext.Provider
      value={{
        threeColumns,
        columnVisibility: visibility.value,
        setColumnVisibility: visibility.setValue,
      }}
    >
      <BaseSplitView
        {...rest}
        columnVisibility={visibility.value()}
        onColumnVisibilityChange={({ columnVisibility }) =>
          visibility.setValue(columnVisibility, { reason: "none" })
        }
        class={joinClass(root().class, props.class)}
        style={[root().rest, props.style ?? null]}
      />
    </SplitViewContext.Provider>
  );
}

/**
 * A column's page: every prop of `nsh/base`'s NavPage, plus the header's `leading` and `trailing`
 * items. On the desktops and the web those items sit in `SplitViewHeader`; on iOS and Android they
 * are the system header's `headerLeft` and `headerRight`. `header` replaces the bar.
 */
export type SplitViewColumnProps = BaseNavPageProps & {
  /** The header's leading item: a way back, or `SplitViewTrigger`. */
  leading?: JSX.Element;
  /** The header's trailing item. */
  trailing?: JSX.Element;
};

/** The sidebar column's page: the frame's fill, and a hairline after it (not on iOS). */
export function SplitViewSidebar(props: SplitViewColumnProps) {
  return columnPage("sidebar", props);
}

/** The content column's page: the page's fill, and a hairline after it (not on iOS). */
export function SplitViewContent(props: SplitViewColumnProps) {
  return columnPage("content", props);
}

/** The detail column's page: the page's fill, with no hairline after it. */
export function SplitViewDetail(props: SplitViewColumnProps) {
  return columnPage("detail", props);
}

/** The bar `SplitViewHeader` draws: its title and the items either side of it, plus every view prop. */
export type SplitViewHeaderProps = Omit<ViewProps, "children"> & {
  /** Which column's bar: the sidebar's has no hairline (default the content column's). */
  column?: SplitViewColumn;
  /** The page's `title`, shown in the bar on the desktops and the web. */
  title?: string;
  /** The bar's leading item. */
  leading?: JSX.Element;
  /** The bar's trailing item. */
  trailing?: JSX.Element;
};

/**
 * The column header the desktops and the web draw. Where the window's own title bar is hidden
 * (`titleBar: { style: "hidden" }`, `titleBar().height` above 0), the header is that title bar:
 * `nsh/base`'s `TitleBar` drags the window, double clicks as the system's bar does, and keeps the
 * header's items clear of the system's window buttons only in the column at the window's edge that
 * meets them, so the sidebar's title sits after macOS's traffic lights and the detail's actions
 * before Windows' caption buttons. It is then as tall as the window's title bar area at least.
 * iOS and Android show the system header instead, which takes the page's `title`, `leading` and
 * `trailing` itself; a column page does not draw this bar there.
 */
export function SplitViewHeader(props: SplitViewHeaderProps) {
  const look = splitViewHeaderLook(props.column ?? "content");
  const [, rest] = split(props, [
    "column",
    "title",
    "leading",
    "trailing",
    "class",
    "classList",
    "style",
  ]);
  const surface = computed(() => look.surface());
  const platformProps = computed(() => surface()?.platformProps ?? {});
  const frame = computed(() => lookClasses(look.frame()));
  const row = computed(() => lookClasses(look.row()));
  const title = computed(() => lookClasses(look.title()));
  const barClass = () =>
    joinClass(
      joinClass(
        frame().class,
        // The ink on the bar, not the title: the title's own class would beat an app's `text-…`.
        lookClasses({ color: colors.foreground } as TextStyle).class,
      ),
      props.class,
    );
  // The leading item, the title and the trailing item, made where the bar that holds them is.
  const items = () => {
    const leading = props.leading;
    return (
      <>
        {leading}
        <View
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: leading ? 0 : 4,
          }}
        >
          <Text class={title().class} style={title().rest}>
            {props.title ?? ""}
          </Text>
        </View>
        {props.trailing}
      </>
    );
  };
  return (
    <If
      when={titleBar().height > 0}
      else={
        <View
          {...rest}
          {...platformProps()}
          class={joinClass(barClass(), row().class)}
          classList={props.classList}
          style={[frame().rest, row().rest, props.style ?? null]}
        >
          {items()}
        </View>
      }
    >
      {/* The window's title bar: `nsh/base` pads the bar itself clear of the window's buttons, so
        the header's own padding goes on the row inside it, not over that inset. */}
      <BaseTitleBar
        {...rest}
        {...platformProps()}
        class={barClass()}
        classList={props.classList}
        style={[frame().rest, { alignItems: "stretch" }, props.style ?? null]}
      >
        <View class={row().class} style={[row().rest, { flex: 1 }]}>
          {items()}
        </View>
      </BaseTitleBar>
    </If>
  );
}

/**
 * The sidebar button: an `IconButton` that reports whether the sidebar is expanded. Its press
 * changes the split's `columnVisibility` through the split: `"all"` to show the sidebar,
 * `"doubleColumn"` in three columns or `"detailOnly"` in two to hide it.
 */
export type SplitViewTriggerProps = Omit<
  IconButtonProps,
  "children" | "icon" | "onPress" | "accessibilityLabel"
> & {
  /** What screen readers say: the sidebar's name ("Sidebar"). */
  accessibilityLabel?: string | null;
  /** The hint over it: the same name, by default. */
  tooltip?: JSX.Element;
};

/**
 * The button that shows and hides the sidebar. It changes the split's `columnVisibility` itself;
 * the app follows the change in `SplitView`'s `onColumnVisibilityChange`, and owns the value only
 * when it passes one. iOS draws the system's sidebar button, so a page leaves this one out there.
 */
export function SplitViewTrigger(props: SplitViewTriggerProps) {
  const ctx = useSplitView();
  const [, rest] = split(props, ["accessibilityLabel", "tooltip"]);
  const label = () => props.accessibilityLabel ?? t("ui.splitView.sidebar");
  const shown = () => sidebarShown(ctx.columnVisibility(), ctx.threeColumns());
  return (
    <IconButton
      {...rest}
      accessibilityState={{ expanded: shown() }}
      onPress={() =>
        ctx.setColumnVisibility(
          shown() ? (ctx.threeColumns() ? "doubleColumn" : "detailOnly") : "all",
          { reason: "triggerPress", source: inputSource() },
        )
      }
      icon={PanelLeft}
      accessibilityLabel={label()}
      tooltip={props.tooltip ?? tooltipBubble(label())}
      hitSlop={props.hitSlop ?? 6}
    />
  );
}

// Private helpers & looks

/** What `SplitView` tells its parts: whether it has a `content` column, and which columns show. */
const SplitViewContext = context<{
  threeColumns: () => boolean;
  columnVisibility: () => ColumnVisibility;
  setColumnVisibility: (
    columnVisibility: ColumnVisibility,
    details?: Partial<ChangeDetails>,
  ) => void;
} | null>(null);

/** The system draws the header on iOS and Android; everywhere else the app's bar does. */
const systemHeader = platform.os === "ios" || platform.os === "android";

/**
 * The split view's own surface: it fills its parent, on the page's fill, and shrinks instead of
 * forcing the columns' widths on the parent. The columns' widths stay the platform's. On a window
 * material (`resolveSurface({ layer: "chrome" }).materialMode === "window"`) the root leaves the ground to the
 * system window material so the chrome column can show it; a content column takes the theme's
 * `window.content` layer when it states one, and stays opaque otherwise.
 */
const splitViewLook = {
  root: (): ViewStyle => ({
    flex: 1,
    minWidth: 0,
    ...(resolveSurface({ layer: "chrome" }).materialMode === "window"
      ? {}
      : { backgroundColor: colors.background }),
  }),
};

/**
 * A column's page: the sidebar on the window's frame (`resolveSurface({ layer: "chrome" })`), the other columns on the
 * page's fill or, over a window material, the theme's `window.content` layer. A native chrome material
 * paints no fill, so the sidebar leaves the background absent rather than covering the system material
 * with the page colour. The page itself is `nsh/base`'s, which paints its content over the page view,
 * so the look states the layout there and the fill on the content view the page draws.
 */
function splitViewColumnLook(column: SplitViewColumn, rounded: () => boolean) {
  const framed = column === "sidebar";
  return {
    /** The column page frame's material style: a terminal draws no material over its page. */
    frameStyle: (): ViewStyle | null => {
      if (terminal) return null;
      return resolveSurface({ layer: "chrome" }).materialStyle;
    },
    page: (): ViewStyle => {
      const chrome = resolveSurface({ layer: "chrome" }).materialStyle;
      const edge = typeof chrome.borderColor === "string" ? chrome.borderColor : undefined;
      const fill = typeof chrome.backgroundColor === "string" ? chrome.backgroundColor : undefined;
      const content = framed ? null : windowContentSurface({ rounded: rounded() });
      return {
        flex: 1,
        minWidth: 0,
        ...(framed
          ? fill === undefined
            ? {}
            : { backgroundColor: fill }
          : (content ?? { backgroundColor: colors.background })),
        ...(platform.os === "ios" || column === "detail"
          ? {}
          : framed
            ? {
                borderEndWidth: surfaceBorderWidth(edge),
                borderEndColor: edge ?? colors.line,
              }
            : {
                borderEndWidth: stroke.hairline,
                borderEndColor: colors.line,
              }),
      };
    },
  };
}

/**
 * The header bar the desktops and the web draw, NSH Gallery's page header: 44 points, the title 15
 * semibold, on the page's fill — the sidebar's on the window's frame, a content column's on its
 * window content layer when stated. The sidebar's bar carries no hairline; the others draw the chrome
 * surface's `borderBottom` when the theme states one. `frame` is the bar's box (its height, fill and
 * hairline), `row` how it lays out its items; where the bar is the window's title bar, `row` goes on
 * a row inside it.
 */
function splitViewHeaderLook(column: SplitViewColumn = "content") {
  const sidebar = column === "sidebar";
  const headerSurface = (): ResolvedSurface | null => (sidebar ? null : contentHeaderSurface());
  return {
    surface: (): ResolvedSurface | null => headerSurface(),
    frame: (): ViewStyle => {
      const edge = sidebar ? null : surfaceBorderBottom("chrome");
      const surface = headerSurface();
      return {
        // density: NSH Gallery's 44-point page header; no `metrics.height` step is 44 in both tiers.
        // A window's title bar area that is taller raises it (`nsh/base`'s `TitleBar` minimum).
        height: 44,
        flexShrink: 0,
        ...(surface !== null
          ? surface.materialStyle
          : sidebar
            ? resolveSurface({ layer: "chrome" }).materialStyle.backgroundColor === undefined
              ? {}
              : {
                  backgroundColor: resolveSurface({ layer: "chrome" }).materialStyle
                    .backgroundColor,
                }
            : windowContentSurface() !== null
              ? {}
              : { backgroundColor: colors.background }),
        ...(edge === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: edge }),
      };
    },
    row: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 12,
    }),
    title: (): TextStyle => ({
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      numberOfLines: 1,
      fontSize: font.size("label"),
      fontWeight: font.weight("title"),
    }),
  };
}

/** A part of the split finds its split here, or throws. */
function useSplitView() {
  const ctx = SplitViewContext();
  if (!ctx) throw new Error("SplitView parts must be used within <SplitView>");
  return ctx;
}

/**
 * Whether `columnVisibility` leaves the sidebar showing. `"doubleColumn"` shows the last two
 * columns: the sidebar is one of them only when there are two.
 */
function sidebarShown(columnVisibility: ColumnVisibility | undefined, threeColumns: boolean) {
  return (
    columnVisibility == null ||
    columnVisibility === "automatic" ||
    columnVisibility === "all" ||
    (columnVisibility === "doubleColumn" && !threeColumns)
  );
}

/** One column's page: the surface, the hairline, and the header for `column`. */
function columnPage(column: SplitViewColumn, props: SplitViewColumnProps) {
  const ctx = SplitViewContext();
  const rounded = () =>
    column !== "sidebar" &&
    ctx != null &&
    sidebarShown(ctx.columnVisibility(), ctx.threeColumns()) &&
    (ctx.threeColumns() ? column === "content" : column === "detail");
  const content = () =>
    column === "sidebar" ? null : windowContentSurface({ rounded: rounded() });
  const look = splitViewColumnLook(column, rounded);
  // children-lint: the same child is drawn in one branch below, re-read when it changes.
  const readKids = () => props.children;
  const [, rest] = split(props, [
    "leading",
    "trailing",
    "header",
    "headerStyle",
    "headerLeft",
    "headerRight",
    "style",
    "children",
  ]);
  const page = computed(() => lookClasses(look.page()));
  return (
    <WindowPaneContext.Provider value={{ column }}>
      <BaseNavPage
        {...rest}
        contentBackground={
          (column === "sidebar" && resolveSurface({ layer: "chrome" }).materialMode === "window") ||
          (column !== "sidebar" && content() !== null)
            ? false
            : props.contentBackground
        }
        headerStyle={props.headerStyle ?? header.headerStyle}
        headerLeft={systemHeader ? (props.headerLeft ?? props.leading) : props.headerLeft}
        headerRight={systemHeader ? (props.headerRight ?? props.trailing) : props.headerRight}
        header={
          props.header ??
          (systemHeader ? undefined : (
            <SplitViewHeader
              column={column}
              title={props.title}
              leading={props.leading}
              trailing={props.trailing}
            />
          ))
        }
        class={joinClass(page().class, props.class)}
        style={[page().rest, props.style ?? null]}
      >
        {/* The page's own fill stops at the header on the desktop host. The content sits on the
          column's surface, which is what NSH Gallery's column paints under its rows. */}
        <If
          when={column === "sidebar" && platform.desktop}
          else={
            <View
              class={
                content() !== null
                  ? undefined
                  : lookClasses({ backgroundColor: look.page().backgroundColor } as ViewStyle).class
              }
              style={{ flex: 1 }}
            >
              <If when={typeof readKids() === "string"} else={readKids()}>
                <Text>{readKids() as string}</Text>
              </If>
            </View>
          }
        >
          <SurfaceFrame
            look={resolveSurface({ layer: "chrome" })}
            style={[
              look.frameStyle(),
              {
                flex: 1,
                ...(look.page().backgroundColor === undefined
                  ? {}
                  : { backgroundColor: look.page().backgroundColor }),
              },
            ]}
          >
            <If when={typeof readKids() === "string"} else={readKids()}>
              <Text>{readKids() as string}</Text>
            </If>
          </SurfaceFrame>
        </If>
      </BaseNavPage>
    </WindowPaneContext.Provider>
  );
}
