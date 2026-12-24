import type { ViewStyle } from "nsh";
import { mount, safeArea, View, windowSize } from "nsh";

// Alert dialog, hover card, toolbar — open chrome in the first screen, nothing floating over it.
import {
  colors,
  resolveSurface,
  rounded,
  shape,
  stroke,
  surfaceBorderWidth,
  terminal,
} from "../../packages/theme";
import {
  Button,
  DialogDescription,
  DialogTitle,
  Link,
  Toggle,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "../../packages/ui";
import { Page, Panel, popoverFace, Row } from "./demo-kit";

const box = { width: 220, flexShrink: 0, margin: 0, maxWidth: 220 };

/** The card a dialog wears, from the public theme roles `dialogCard` reads. The look itself stays in `dialog.tsx`. */
function dialogFace(width: number): ViewStyle {
  const modal = resolveSurface({ layer: "modal" }).style;
  const glass: ViewStyle = {};
  if (modal.backdropFilter !== undefined) glass.backdropFilter = modal.backdropFilter;
  if (modal.glassEffect !== undefined) glass.glassEffect = modal.glassEffect;
  return {
    margin: "auto",
    width,
    maxWidth: "90%",
    ...rounded(shape.modal),
    borderWidth: terminal
      ? stroke.hairline
      : surfaceBorderWidth(modal.borderColor as string | undefined),
    padding: 20,
    gap: 12,
    maxHeight: windowSize().height - safeArea().top - safeArea().bottom - 48,
    ...(terminal
      ? { borderColor: colors.border }
      : {
          backgroundColor: modal.backgroundColor,
          boxShadow: modal.boxShadow,
          borderColor: modal.borderColor,
          ...glass,
        }),
  };
}

mount(() => (
  <Page>
    <Panel title="Surfaces">
      {/* The card an alert would wear: `alert-dialog` asks the system, so the card is drawn here. */}
      <Row label="alert">
        <View style={[dialogFace(220), box]}>
          <DialogTitle>Delete file?</DialogTitle>
          <DialogDescription>This cannot be undone.</DialogDescription>
          <View style={{ flexDirection: "row", gap: 8, paddingTop: 4, justifyContent: "flex-end" }}>
            <Button size="sm" variant="secondary">
              Cancel
            </Button>
            <Button size="sm" variant="destructive">
              Delete
            </Button>
          </View>
        </View>
      </Row>
      <Row label="hover">
        <View style={[popoverFace(), box]}>
          <DialogTitle>Ada Lovelace</DialogTitle>
          <DialogDescription>First programmer.</DialogDescription>
        </View>
      </Row>
      <Row label="tools">
        <Toolbar accessibilityLabel="Formatting" style={{ alignSelf: "flex-start", flexShrink: 0 }}>
          <ToolbarGroup accessibilityLabel="Marks">
            <Button variant="ghost" size="sm" accessibilityLabel="Bold">
              Bold
            </Button>
            <Toggle pressed accessibilityLabel="Italic">
              Italic
            </Toggle>
          </ToolbarGroup>
          <ToolbarSeparator />
          <Link href="https://nsh.dev" openWith="app">
            Site
          </Link>
          <Button variant="ghost" size="sm" disabled accessibilityLabel="Off">
            Off
          </Button>
        </Toolbar>
      </Row>
    </Panel>
  </Page>
));
