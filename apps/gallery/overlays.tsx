import type { TextStyle, ViewStyle } from "nsh";
import { Text, View, mount, safeArea, windowSize } from "nsh";

// Family 6: tooltip, popover, dialog, sheet, toast — every surface, in the first screen.
import { alpha, colors, font, rounded, shape, stroke, surface } from "../../packages/theme";
import {
  Button,
  DialogDescription,
  DialogTitle,
  IconButton,
  Toast,
  ToastAction,
} from "../../packages/ui";
import { Page, Panel, popoverFace, Row } from "./demo-kit";

const box = { width: 220, flexShrink: 0 };

/** The card a dialog wears, from the public theme roles `dialogCard` reads. The look itself stays in `dialog.tsx`. */
function dialogFace(width: number): ViewStyle {
  return {
    margin: "auto",
    width,
    maxWidth: "90%",
    ...surface("modal").style,
    ...rounded(shape.modal),
    borderWidth: stroke.hairline,
    padding: 20,
    gap: 12,
    maxHeight: windowSize().height - safeArea().top - safeArea().bottom - 48,
  };
}

/**
 * The modal surface's backdrop layer, the first child of a face that spreads `surface("modal").style`:
 * an exact-blur material (liquid glass) blurs in its own layer so the face keeps its outer shadow.
 */
function ModalBackdrop() {
  return () => {
    const layer = surface("modal").backdrop;
    return layer ? <View style={[layer, rounded(shape.modal)]} /> : null;
  };
}

/** A sheet's panel: the modal surface against the edge it slides in from. */
function sheetFace(side: "bottom" | "right"): ViewStyle {
  return {
    ...surface("modal").style,
    ...rounded(shape.modal),
    borderWidth: stroke.hairline,
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
    gap: 6,
    ...(side === "right" ? { height: "100%" } : null),
  };
}

/** The tooltip bubble's class. The page paints `box` over the inverse surface, so only the class shows. */
function tooltipClass(rich?: boolean) {
  return rich
    ? "gap-2 rounded-(--radius-lg) p-2.5"
    : "flex-row items-center gap-2 rounded-(--radius-md) px-2 py-1";
}

/** A tooltip's quieter text (a shortcut, a time): `detail`'s type, the inverse ink at 72%. Private to `tooltip.tsx`. */
function tooltipNoteFace(): TextStyle {
  return {
    fontSize: font.size("detail"),
    lineHeight: font.lineHeight("detail"),
    color: alpha(surface("inverse").ink, 0.72),
  };
}

/** The sheet grabber: one 36×5 pill, private to `sheet.tsx`. */
function sheetGrabberFace(): ViewStyle {
  const height = 5;
  return {
    width: 36,
    height,
    borderRadius: Math.ceil(height / 2),
    alignSelf: "center",
    backgroundColor: alpha(colors.mutedForeground, 0.4),
  };
}

/** A toast's title: 14 points semibold, the inverse ink. Private to `toast.tsx`. */
function toastTitleFace(): TextStyle {
  return { fontSize: 14, fontWeight: font.weight("title"), color: surface("inverse").ink };
}

/** A toast's description: 13 points, tabular, the inverse ink. */
function toastTextFace(): TextStyle {
  return { fontSize: 13, color: surface("inverse").ink, fontVariant: ["tabular-nums"] };
}

function SheetFrame(props: { side: "bottom" | "right"; children: unknown }) {
  const bottom = props.side === "bottom";
  return (
    <View
      style={{
        width: 220,
        height: bottom ? 132 : 116,
        backgroundColor: colors.mutedForeground,
        borderRadius: 10,
        overflow: "hidden",
        justifyContent: bottom ? "flex-end" : "center",
        alignItems: bottom ? "stretch" : "flex-end",
      }}
    >
      {props.children as never}
    </View>
  );
}

mount(() => (
  <Page>
    <Panel title="Overlays">
      <Row label="line">
        <View class={tooltipClass()} style={box}>
          <Text class="text-xs">Saved</Text>
        </View>
      </Row>
      <Row label="rich">
        <View class={tooltipClass(true)} style={box}>
          <Text class="text-xs">Share</Text>
          <Text style={tooltipNoteFace()}>Anyone with the link</Text>
        </View>
      </Row>
      <Row label="popover">
        <View style={[popoverFace(), box]}>
          <DialogTitle>Calendar</DialogTitle>
          <DialogDescription>Week of May 12.</DialogDescription>
        </View>
      </Row>
      <Row label="compact">
        <View style={[popoverFace(true), box]}>
          <DialogTitle>One short note</DialogTitle>
        </View>
      </Row>
      <Row label="dialog">
        <View style={[dialogFace(220), box, { margin: 0, maxWidth: 220, gap: 12 }]}>
          <ModalBackdrop />
          <DialogTitle>Delete file?</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
          <View style={{ flexDirection: "row", gap: 8, justifyContent: "flex-end" }}>
            <Button size="sm" variant="secondary" disabled>
              Cancel
            </Button>
            <Button size="sm" variant="destructive">
              Delete
            </Button>
          </View>
        </View>
      </Row>
      <Row label="bottom">
        <SheetFrame side="bottom">
          <View style={sheetFace("bottom")}>
            <ModalBackdrop />
            <View style={sheetGrabberFace()} />
            <DialogTitle>Filters</DialogTitle>
            <DialogDescription>Sort and price.</DialogDescription>
          </View>
        </SheetFrame>
      </Row>
      <Row label="right">
        <SheetFrame side="right">
          <View style={{ ...sheetFace("right"), width: 156 }}>
            <ModalBackdrop />
            <DialogTitle>Side sheet</DialogTitle>
            <DialogDescription>From the edge.</DialogDescription>
          </View>
        </SheetFrame>
      </Row>
      <Row label="toast">
        <Toast style={box}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={toastTitleFace()}>Deleted</Text>
            <Text style={toastTextFace()}>Undo to restore.</Text>
          </View>
          <ToastAction label="Undo" onPress={() => {}} />
          <IconButton variant="ghost" size="xs" accessibilityLabel="Dismiss">
            <Text style={{ fontSize: 14 }}>×</Text>
          </IconButton>
        </Toast>
      </Row>
    </Panel>
  </Page>
));
