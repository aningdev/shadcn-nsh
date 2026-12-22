// A tree: the row (`TreeRow`) and the `Tree` that wears it.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.

import type { ViewProps } from "nsh";
import { platform, signal, split, Text, View } from "nsh";
import { Tree as BaseTree, type TreeEntry, type TreeProps as BaseTreeProps } from "nsh/base";

import { control, colors, rounded, terminal, TERMINAL_COLUMN, TERMINAL_GAP, font } from "../theme";
import { disabledClass, fillInkClass, focusRingClass, pressedClass } from "./lib/feedback";
import { ChevronRight, File, Folder, FolderOpen, Icon, type IconSource } from "./lib/icons";
import { inkClass, joinClass, lookClasses } from "./lib/look";
import { motionClass } from "./lib/motion";
import { itemRadius } from "./lib/popup";
import { controlSize } from "./lib/sizes";
import { baseChange, type ChangeDetails } from "./lib/state";
import { cardSurface } from "./lib/surface-look";

/** An item of a tree (`items`), from `nsh/base`. */
export type { TreeItem } from "nsh/base";

/** A tree's ref, from `nsh/base`. */
export type { TreeRef } from "nsh/base";

/** `nsh/base` Tree with row chrome and `TreeRow` by default. */
export type TreeProps = Omit<
  BaseTreeProps,
  "onExpandedChange" | "onSelectedChange" | "onExpand" | "onCollapse" | "onAction"
> & {
  /** The items open changed: their `id`s, and `details` (`reason: "none"`: `nsh/base` carries no
   * reason for an expand). */
  onExpandedChange?: (expanded: string[], details: ChangeDetails) => void;
  /** The selected item's `id` changed: the `id`, and `details` (`reason: "none"`). */
  onSelectedChange?: (selected: string, details: ChangeDetails) => void;
  /** The user expanded the item of `id`, after `onExpandedChange`: the `id`, and `details`. */
  onExpand?: (id: string, details: ChangeDetails) => void;
  /** The user collapsed the item of `id`, after `onExpandedChange`: the `id`, and `details`. */
  onCollapse?: (id: string, details: ChangeDetails) => void;
  /** The user acted on the item of `id` (Return on a leaf, a double press): the `id`, and
   * `details`. */
  onAction?: (id: string, details: ChangeDetails) => void;
};

/** A row of a tree (`renderRow`, `onSelect`), from `nsh/base`. */
export type { TreeEntry };

/**
 * What a row draws besides the entry the tree gives it, plus every view prop (`class`,
 * `testID`, the accessibility ones), spread on the row.
 */
export type TreeRowProps = Omit<ViewProps, "children"> & {
  entry: TreeEntry;
  /** The row's icon (a file's, a folder's own), in place of the entry's: a lucide `IconNode`, or an
   * image source, such as a set's SVG `data:` URI. */
  icon?: IconSource;
  tint?: string;
  description?: string;
};

/**
 * A row's content: its chevron (folders), its icon (`icon`, else a folder
 * that opens with it or a file), its label and a `description` at the end.
 */
export function TreeRow(props: TreeRowProps) {
  // structural: the terminal row draws its own marks as text and no icons.
  if (terminal) return <TerminalTreeRow {...props} />;
  const [, rest] = split(props, [
    "entry",
    "icon",
    "tint",
    "description",
    "class",
    "classList",
    "style",
  ]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[
        {
          height: treeRowHeight(),
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingEnd: 8,
          paddingStart: 4 + props.entry.depth * treeIndent,
        },
        props.style ?? null,
      ]}
    >
      <View
        class={`${motionClass("transform")} group-aria-expanded:rotate-90 rtl:group-aria-expanded:-rotate-90 ${
          props.entry.folder ? "" : "opacity-0"
        }`}
        style={{ width: 14, height: 14 }}
      >
        <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
      </View>
      {props.icon ? (
        <Icon icon={props.icon} size={16} tint={props.tint ?? colors.mutedForeground} />
      ) : props.entry.folder ? (
        <View style={{ width: 16, height: 16 }}>
          <View class="group-aria-expanded:hidden">
            <Icon icon={Folder} size={16} tint={colors.mutedForeground} />
          </View>
          <View class="hidden group-aria-expanded:flex">
            <Icon icon={FolderOpen} size={16} tint={colors.mutedForeground} />
          </View>
        </View>
      ) : (
        <Icon icon={File} size={16} tint={colors.mutedForeground} />
      )}
      <Text class={treeLabelClass()} style={{ fontSize: font.size("body"), numberOfLines: 1 }}>
        {props.entry.label}
      </Text>
      {props.description ? (
        <Text class={inkClass(colors.mutedForeground)} style={{ fontSize: controlSize.detail }}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

/** A tree in a card: base's virtualized list of rows, `TreeRow` by default. */
export function Tree(props: TreeProps) {
  // Which row is chosen, for the material its own view draws (a class cannot carry one).
  const lastSelected = signal<string | null>(props.defaultSelected ?? null);
  const chosen = (id: string) =>
    (props.selected !== undefined ? props.selected : lastSelected()) === id;
  const [, rest] = split(props, [
    "class",
    "classList",
    "listClass",
    "itemClass",
    "renderItem",
    "reveal",
    "style",
    "onExpandedChange",
    "onSelectedChange",
    "onExpand",
    "onCollapse",
    "onAction",
  ]);
  // Read in the bindings, not once here: a theme switch must repaint the frame with it.
  return (
    <BaseTree
      {...rest}
      onExpandedChange={(event) => props.onExpandedChange?.(event.expanded, baseChange())}
      onSelectedChange={(event) => {
        lastSelected.set(event.selected);
        props.onSelectedChange?.(event.selected, baseChange());
      }}
      onExpand={(event) => props.onExpand?.(event.id, baseChange())}
      onCollapse={(event) => props.onCollapse?.(event.id, baseChange())}
      onAction={(event) => props.onAction?.(event.id, baseChange())}
      reveal={props.reveal ?? true}
      class={joinClass(treeFrame().class, props.class)}
      classList={props.classList}
      listClass={joinClass(treeListLook().class, props.listClass)}
      itemClass={joinClass(treeItemClass(props.renderItem === undefined), props.itemClass)}
      renderItem={
        props.renderItem === undefined
          ? (entry) => <TreeRow entry={entry} {...chosenRowLook(() => chosen(entry.id))} />
          : props.renderItem
      }
      style={[treeFrame().style, props.style ?? null]}
    />
  );
}

// Shared tree primitives

const desktop = platform.desktop;

/**
 * A row's height: 4 points under a pointer's 32-point row (28), or the theme's tallest height on a
 * touch screen, a finger's target whole. A well is as tall as its rows are:
 * `height: rows * treeRowHeight()` (plus the list's padding) shows `rows` of them, and more scroll.
 * Read where it is drawn, so a theme switch redraws the rows and every well sized from it.
 *
 * density: NSH Gallery's tree row, a fixed 32-point row less 4 with a pointer (28) and the theme's
 * tallest height whole on touch (48 in NSH Gallery); `controlHeight.md` is 28/40, so no step lands
 * on 28/48.
 */
export const treeRowHeight = (): number => (desktop ? 32 - 4 : controlSize.row);

// Private helpers & looks

/**
 * The list's inset: 6 points around the rows with a pointer or on touch, none on the terminal's
 * own grid.
 */
function treeListLook(): { class: string } {
  if (terminal) return { class: "" };
  return { class: "p-1.5" };
}

/**
 * A row: quiet until hovered, the selected one in the list's selected fill with its label in the
 * ink that fill names (a color, not a weight: the labels keep their widths), the keyboard's ring on
 * the row the keys act on while the tree's focus shows (not after a click), disabled ones dimmed.
 * The row's states are a list's: `control("list")`'s hover wash and selection fill, its corners
 * concentric with the tree's frame (`itemRadius`).
 * The ring is drawn inside the row: the rows fill the list's width, whose
 * scroll view clips what reaches past its sides.
 */
const treeItemClass = (ownRows: boolean) =>
  `group ${motionClass("colors")} ${control("list").hoverClass} ${pressedClass()} ` +
  `${ownRows ? control("list").selectedRow.class : control("list").selectedClass} ${lookClasses(rounded(itemRadius())).class} ` +
  `${focusRingClass("focus-visible", { inset: true })} ${disabledClass()}`;

/**
 * The chosen row in the platform's selection material, where the theme asks for it: drawn on the
 * row's content, which fills the item, with the item's corners and the hover wash over it. Rows an
 * app draws itself (`renderItem`) keep the item's selected fill.
 */
const chosenRowLook = (chosen: () => boolean) => {
  const material = () => (chosen() ? control("list").selectedRow.platformProps.macos : undefined);
  return {
    get macos() {
      return material();
    },
    get class() {
      if (material() === undefined) return undefined;
      const corner = lookClasses(rounded(itemRadius())).class;
      return joinClass(
        corner,
        lookClasses({ backgroundColor: control("list").hover }, "group-hover").class,
      );
    },
  };
};

/**
 * A row's label: quiet until the row is selected, the selected row's fill's own ink then (`list.item.selectedInk`, the foreground for a neutral selected wash).
 */
const treeLabelClass = () =>
  `text-muted-foreground ${fillInkClass(control("list").selectedInk, "group-selected")} flex-1`;

/** How far each level is indented, in points. */
const treeIndent = 14;

/**
 * The tree's frame: the card surface's fill and edge (`cardSurface`: its hairline edge
 * where the theme draws one), the container's corners, clipped. The body, not the lifted card:
 * base's tree is one host, and the clip that keeps its rows inside would also take the card's
 * shadow, so an inline tree keeps the card's body as a palette does. Read where it is drawn, so a
 * theme switch repaints the frame. The app's `class` and `style` come after both.
 */
const treeFrame = () => {
  const look = lookClasses(cardSurface({ elevation: false, terminalBox: false }));
  return {
    class: joinClass(look.class, "overflow-hidden text-card-foreground") as string,
    style: look.rest ?? {},
  };
};

// Terminal

/**
 * A row in a terminal: two columns a level, then the folder's own mark
 * (`▸ ` closed, `▾ ` open, from the row's expanded state) or two blank
 * columns on a leaf, so a level's labels line up and a child's mark sits
 * under its parent's label; no icons. The row draws its marks itself, so
 * the core adds none (a marked first text, or a leading empty box).
 */
function TerminalTreeRow(props: TreeRowProps) {
  const indent = props.entry.depth * 2 * TERMINAL_COLUMN;
  const [, rest] = split(props, [
    "entry",
    "icon",
    "tint",
    "description",
    "class",
    "classList",
    "style",
  ]);
  return (
    <View
      {...rest}
      class={props.class}
      classList={props.classList}
      style={[{ flexDirection: "row", alignItems: "center" }, props.style ?? null]}
    >
      {indent > 0 ? <View style={{ width: indent, flexShrink: 0 }} /> : null}
      {props.entry.folder ? (
        <>
          <Text class="text-muted-foreground group-aria-expanded:hidden">▸ </Text>
          <Text class="text-muted-foreground hidden group-aria-expanded:flex">▾ </Text>
        </>
      ) : (
        <View style={{ width: 2 * TERMINAL_COLUMN, flexShrink: 0 }} />
      )}
      <Text class={treeLabelClass()} style={{ numberOfLines: 1 }}>
        {props.entry.label}
      </Text>
      {props.description ? (
        <Text class={inkClass(colors.mutedForeground)} style={{ marginStart: TERMINAL_GAP }}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}
