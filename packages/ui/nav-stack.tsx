// A navigation stack: `nsh/base`'s NavStack and NavPage, and the header the desktops and the web
// draw — a back button, the title, a trailing slot — which iOS and Android take from the system
// instead. The parts wear `navPageLook`; the stack's own fill stays in this file.

import type { JSX, TextStyle, ViewProps, ViewStyle } from "nsh";
import { computed, context, platform, split, Text, View } from "nsh";
import {
  NavPage as BaseNavPage,
  NavStack as BaseNavStack,
  type NavPageProps as BaseNavPageProps,
  type NavStackProps as BaseNavStackProps,
} from "nsh/base";
import { t } from "nsh/i18n";

import {
  colors,
  controlHeight,
  font,
  header,
  layerSurface,
  stroke,
  surfaceBorderBottom,
  tier,
  windowContentSurface,
} from "../theme";
import { IconButton } from "./button";
import { ChevronLeft } from "./lib/icons";
import { joinClass, lookClasses } from "./lib/look";
import { baseChange, type ChangeDetails } from "./lib/state";
import { type Live } from "./lib/utils";

// The stack and its routes are `nsh/base`'s, with nothing drawn on them: one module to import a
// page's navigation from.
export { createNavStack, type NavStackChangeEvent, type NavStackState } from "nsh/base";

/** What a page reads from the stack it stands in: how many pages it holds, and how to leave one. */
export type NavPageSlot = {
  /** The pages on the stack, the one shown included: more than one means a page to go back to. */
  pages: () => number;
  /** Leaves the page, as the header's back button does: the page's `onBackPress` first, then the pop
   * `popOnBack` allows. */
  back: () => void;
};

/** A stack's props: its routes, the page shown, and the rest of `nsh/base`'s `NavStack`. */
export type NavStackProps<R> = Omit<BaseNavStackProps<R>, "onChange"> & {
  /** The routes changed: pushed, popped, replaced or set by the app, or a page the user went back
   * from (a back button, a swipe, the browser's back). After the change is rendered; not for the
   * routes the stack starts with. The routes now, bottom to top; `details` says how
   * (`reason: "none"`: `nsh/base` does not say which move it was). */
  onChange?: (routes: readonly R[], details: ChangeDetails) => void;
};

/** `PageHeader`'s props: the title, the trailing item, and what the back button reads. */
export type PageHeaderProps = {
  /** The title: text, or a function of what it reads, re-read as that changes. */
  title?: Live<string>;
  /** The page's `headerRight`: the system header's trailing item, and this one's. */
  right?: JSX.Element;
  /** The page below this one, when there is one: the back button's press. */
  back?: () => void;
  /** Whether it has one: a page below the one shown. */
  above: () => boolean;
  /** Tailwind classes on the bar, after the look's. */
  class?: ViewProps["class"];
  /** Tailwind classes toggled on the bar. */
  classList?: ViewProps["classList"];
  /** Over the header's look's style. */
  style?: ViewProps["style"];
};

/**
 * The page's header: the element drawn there, or a function of the page it heads, which gets the
 * slot the header `NavPage` draws for you reads — so a header of the app's own answers Back the way
 * that one does, without the page's `onBackPress` and the stack being threaded through it.
 *
 * A function, because `nsh/base` mounts the header in the page's own header host, where what the
 * page provides around its children does not reach: an element passed here reads the stack's slot,
 * not the page's.
 */
export type NavPageHeader = JSX.Element | ((page: NavPageSlot) => JSX.Element);

/**
 * A page of the stack. Every prop of `nsh/base`'s [`NavPage`](https://nsh.dev/elements/nav-page)
 * passes through but `header`, which also takes a function of the page; `style` goes over the
 * look's. On the desktops and the web it draws the page's header for you — the back button while
 * there is a page below, `title`, and `headerRight` at its trailing edge — unless `header` says what
 * to draw instead; iOS and Android show their system header, which takes `title` and `headerRight`
 * itself, and this one does not draw.
 */
export type NavPageProps = Omit<BaseNavPageProps, "header"> & { header?: NavPageHeader };

/**
 * A stack of pages, one shown at a time, telling each page how deep the stack is and how to leave it.
 * Every prop of `nsh/base`'s [`NavStack`](https://nsh.dev/elements/nav-stack) passes through; `style`
 * goes over the look's. The slot is given around the stack, not around each page: `nsh/base` reads
 * what a route renders to find the `<NavPage>` it turns into a screen, so nothing may wrap it.
 */
export function NavStack<R>(props: NavStackProps<R>) {
  const [, rest] = split(props, ["children", "class", "style", "onChange"]);
  const look = navStackLook;
  const root = computed(() => lookClasses(look.root()));
  return (
    <NavPageSlotContext.Provider
      value={{ pages: () => props.state.routes().length, back: () => props.state.pop() }}
    >
      <BaseNavStack
        {...rest}
        onChange={(event) => props.onChange?.(event.routes, baseChange())}
        class={joinClass(root().class, props.class)}
        style={[root().rest, props.style ?? null]}
      >
        {props.children}
      </BaseNavStack>
    </NavPageSlotContext.Provider>
  );
}

/**
 * The header the desktops and the web draw: the back button while `above()` says there is a page
 * below, the title, and the trailing slot. `NavPage` draws it for you; pass it to
 * `NavPage`'s `header` when a page's header is a header with something added to it, so Back keeps
 * the page's `onBackPress` and the stack's pop.
 */
export function PageHeader(props: PageHeaderProps) {
  const pane = WindowPaneContext();
  const look = navPageLook;
  const covered = () =>
    windowContentSurface() !== null ||
    (pane != null && layerSurface("chrome").materialMode === "window");
  const bar = computed(() => lookClasses(look.header(covered())));
  return (
    <View
      class={joinClass(
        joinClass(
          bar().class,
          // The ink on the bar, not the title: the title's own class would beat an app's `text-…`.
          lookClasses({ color: header.headerStyle.color } as TextStyle).class,
        ),
        props.class,
      )}
      classList={props.classList}
      style={[bar().rest, props.style ?? null]}
    >
      <If when={props.above()}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel={t("ui.navStack.back")}
          onPress={() => props.back?.()}
        />
      </If>
      <Text style={lookClasses(look.title()).rest}>{props.title ?? ""}</Text>
      <If when={props.right}>{props.right}</If>
    </View>
  );
}

/** A page of the stack: its `header` on the desktops and the web, its content below it. */
export function NavPage(props: NavPageProps) {
  const slot = NavPageSlotContext();
  const pane = WindowPaneContext();
  const look = navPageLook;
  /** A `SplitView` column already handles the window material surface. */
  const handled = () => pane != null && layerSurface("chrome").materialMode === "window";
  const content = () => (handled() ? null : windowContentSurface({ rounded: false }));
  const [, rest] = split(props, ["header", "class", "style", "children"]);
  /** Whether a page stands below this one, so the header has a back button to offer. */
  const above = () => slot != null && slot.pages() > 1;
  /** Whether the page has a header to draw: a back button to offer, a title, or a trailing action. */
  const hasHeader = () => props.title != null || props.headerRight != null || above();
  /** The user pressed back: `onBackPress` first, as the platform's back buttons do, then the pop
   * `popOnBack` allows. */
  const back = () => {
    props.onBackPress?.();
    if (props.popOnBack !== false) slot?.back();
  };
  // The page hands a header of the app's own what it reads to draw a back button of its own: the
  // same depth and the same press the drawn header uses (a custom one replaces it, not what it does).
  const pageSlot: NavPageSlot = { pages: () => slot?.pages() ?? 1, back };
  const own = props.header;
  // Read once, here where the header is drawn.
  const header =
    own == null ? (
      <If when={hasHeader()}>
        <PageHeader
          title={props.title}
          right={props.headerRight}
          back={slot ? back : undefined}
          above={above}
        />
      </If>
    ) : typeof own === "function" ? (
      own(pageSlot)
    ) : (
      own
    );
  const page = computed(() => lookClasses(look.page(handled())));
  const system = platform.os === "ios" || platform.os === "android";
  return (
    <BaseNavPage
      {...rest}
      // System headers take `headerRight`; the drawn header has it in `header`, where the same
      // element must not be mounted twice (the native slot would consume it first).
      headerRight={system ? props.headerRight : undefined}
      // The system header wears the same roles as theme classes, which NSH resolves natively, so a
      // theme or scheme switch reaches it (a token read into `headerStyle` does not); the page's own
      // `headerClass` and `headerStyle` go over them.
      headerClass={
        system
          ? joinClass("bg-background text-foreground tint-primary", props.headerClass)
          : props.headerClass
      }
      contentBackground={handled() || content() !== null ? false : props.contentBackground}
      header={header}
      class={joinClass(page().class, props.class)}
      style={[page().rest, props.style ?? null]}
    >
      {props.children}
    </BaseNavPage>
  );
}

// Private helpers & looks

/** A page's parts as the looks they wear. A look's fill,
 * edge, corner and ink are classes (`lookClasses`); the rest is style. */
interface NavPageLook {
  /** The page: the window's area. Its fill is `nsh/base`'s, or the window content layer's face
   * over a window material; a page inside a `SplitView` column draws no layer of its own. */
  page(handled?: boolean): ViewStyle;
  /** The header the desktops and the web draw: a bar of the page header's height on the page's
   * fill, the chrome surface's `borderBottom` under it when stated, the room either side its
   * padding leaves. The fill and the hairline's color are classes, so an app's `class` reaches
   * them. `covered` leaves the fill to the window content layer or the column page. */
  header(covered?: boolean): ViewStyle;
  /** The header's title: the theme's `title` type, semibold, in the page's text color, taking
   * the room the back button and the trailing slot leave. */
  title(): TextStyle;
}

/**
 * The look of a page. The header is the app's own on the desktops and the web — `nsh/base` draws
 * no title and no back button there — so it takes the roles the theme keeps for a header wherever
 * it comes from (`header.headerStyle`: the page's fill, the text color, the accent for the tint)
 * and the chrome surface's `borderBottom` under it. iOS and Android draw the system header instead: this
 * look draws nothing there, and `NavPage` gives that header the same roles as theme classes. The page view carries the layout; the fill under the content is
 * `nsh/base`'s (`colors.background`), painted over anything the page view would set.
 */
const navPageLook: NavPageLook = {
  // The page view's own fill and border are drawn over by `nsh/base`, which paints the page's
  // content on the theme's `background` unless `contentBackground` is off: over a window material
  // the content layer is the page's own face instead, and inside a SplitView column the column
  // has already drawn the surface.
  page: (handled = false): ViewStyle => ({
    flex: 1,
    ...(handled ? {} : (windowContentSurface({ rounded: false }) ?? {})),
  }),
  header: (covered = false): ViewStyle => {
    const edge = surfaceBorderBottom("chrome");
    return {
      height: navPageSize.height,
      flexDirection: "row",
      alignItems: "center",
      gap: navPageSize.gap,
      paddingHorizontal: navPageSize.padding,
      ...(covered || windowContentSurface() !== null
        ? {}
        : { backgroundColor: header.headerStyle.backgroundColor }),
      ...(edge === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: edge }),
    };
  },
  title: (): TextStyle => ({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    fontSize: navPageSize.title,
    fontWeight: font.weight("title"),
    numberOfLines: 1,
  }),
};

const pointer = tier === "pointer";

/** A page header is a bar, not a control row: shadcn's `h-12`, above a control height scale whose
 * tallest step is the row. */
const HEADER = 48;

/**
 * The page header's numbers: its `height` (a bar's: the theme's tallest height step, and never
 * shorter than `HEADER`), the `padding` either side and the `gap` between its items (the header's
 * own: shadcn's `px-3` and a 8-point gap, the frame's rather than a control's), and the side of
 * its `title` (the theme's `title` type role).
 */
const navPageSize = {
  get height() {
    return Math.max(controlHeight.lg, HEADER);
  },
  get padding() {
    // density: shadcn's `px-3` with a pointer and the touch screen's 16; no theme states 12/16 as
    // `metrics.density.pad` (NSH Gallery's is 12/12, the platform themes' 16/16).
    return pointer ? 12 : 16;
  },
  gap: 8,
  get title() {
    return font.size("title");
  },
};

/** The stack's parts as the look it wears. */
interface NavStackLook {
  /** The window's area the pages stand in, on the page's fill. */
  root(): ViewStyle;
}

/**
 * The look of a stack: nothing of its own, the fill of the page. The pages are the stack's, drawn
 * one at a time by `nsh/base`; the stack itself only says what its ground is. On a window material
 * (`layerSurface("chrome").materialMode === "window"`) the stack leaves the ground to the system
 * window material, and each page takes the theme's `window.content` layer when it states one.
 */
const navStackLook: NavStackLook = {
  root: (): ViewStyle => ({
    flex: 1,
    ...(layerSurface("chrome").materialMode === "window"
      ? {}
      : { backgroundColor: colors.background }),
  }),
};

const NavPageSlotContext = context<NavPageSlot | null>(null);

/** A `SplitView` column, as pages inside it read it from `WindowPaneContext`. */
export type WindowPane = {
  readonly column: "sidebar" | "content" | "detail";
};

/** What a `SplitView` column tells pages inside it: the column has already handled the window
 * material surface, so pages must not draw its face, corner, edge or header fill again. */
export const WindowPaneContext = context<WindowPane | null>(null);
