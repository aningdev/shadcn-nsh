// Windows: NSH Gallery's scene,
// ported to this library. A small writing
// app whose workspace is the shell's window: the document opens in a frameless window of its own, an
// inspector floats beside it, preferences open as a dialog sized to their rows and a command palette
// pops up over everything. Every window reads the same signals, so the inspector's edits show in the
// document at once. The windows, their state and the palette's search are `nsh/desktop` and
// `nsh/base`'s; the cards, buttons, badges, stats and command rows are this library's.

import {
  AppWindow,
  Check,
  Download,
  FileText,
  type IconNode,
  Layers,
  Monitor,
  PanelLeft,
  Search,
  SlidersHorizontal,
  X,
} from "lucide";
import {
  cleanup,
  effect,
  type JSX,
  keymap,
  LayoutAnimation,
  type LayoutAnimationConfig,
  locale,
  platform,
  reduceMotion,
  Scroll,
  signal,
  Text,
  untracked,
  View,
} from "nsh";
import { Input as BaseInput } from "nsh/base";
import {
  currentWindow,
  isAvailable,
  Window,
  type WindowMode,
  type WindowRef,
  windows,
  type WindowState,
} from "nsh/desktop";

import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Command, CommandEmpty, type CommandItem, CommandRow } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { ItemMedia } from "@/components/ui/item";
import { Pressable } from "@/components/ui/pressable";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Stat } from "@/components/ui/stat";
import { Status } from "@/components/ui/status";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TitleBar, WindowControls, WindowResizeEdges } from "@/components/ui/title-bar";
import { toast, Toaster } from "@/components/ui/toast";
import { Toggle } from "@/components/ui/toggle";
import { Toolbar } from "@/components/ui/toolbar";
import { Icon } from "@/lib/ui/icons";
import { alpha, colors, font as themeFont, resolveSurface, terminal } from "@/lib/ui/theme";

import { Tip } from "../../components/actions";
import { CaptionLine, DeskCard } from "../../components/desktop";
import { DemoPage, plainRow } from "../../components/kit";
import { Appear } from "../../components/motion";
import { SystemNote, ThemedSwitch } from "../../components/system-controls";
import { drawsWindowMaterial } from "../../lib/window-backdrop";

/** Windows of the app's own: macOS, Windows and Linux. */
const supported = isAvailable && platform.desktop;
const mac = platform.os === "macos";
const pointer = platform.desktop;
/** The page's sizes: a pointer's compact tier, a touch screen's roomier one. */
const size = pointer
  ? { body: 13, note: 12, row: 48, tile: 30 }
  : { body: 15, note: 13, row: 60, tile: 36 };

// --- The document every window shares --------------------------------------------------------

type TextSize = "s" | "m" | "l";
const FONT: Record<TextSize, number> = { s: 14, m: 16, l: 19 };

/** A block of the document: a paragraph, a section's heading or an item of a list. */
type BlockKind = "paragraph" | "heading" | "item";
const block = (kind: BlockKind, text: string) => ({ kind, text: signal(text) });
type Block = ReturnType<typeof block>;

const doc = {
  title: signal("Release notes 2.4"),
  blocks: [
    block("paragraph", "Version 2.4 gives every desktop app windows of its own."),
    block(
      "paragraph",
      "Open a document beside the workspace, keep the inspector floating over it, and reach any command from the palette without leaving the keyboard.",
    ),
    block("heading", "What's new"),
    block("item", "Windows open where you left them"),
    block("item", "The inspector follows the document you are editing"),
    block("item", "Exports show their progress on the Dock and the taskbar"),
    block("heading", "Fixes"),
    block("item", "Leaving full screen restores the window's size"),
    block("item", "Dialogs open centered on the window that asked for them"),
  ] as Block[],
  saved: signal(""),
  size: signal<TextSize>("m"),
  mono: signal(false),
  /** The export's share done while it runs. */
  exporting: signal<number | null>(null),
};
/** The document's text, a block a line. */
const body = () => doc.blocks.map((b) => b.text()).join("\n");
doc.saved.set(body());
const edited = () => body() !== doc.saved();
const words = () => (body().match(/\S+/g) ?? []).length;
const minutes = () => Math.max(1, Math.round(words() / 200));
/** The opening paragraphs, run together, for the workspace's preview. */
const excerpt = () =>
  doc.blocks
    .filter((b) => b.kind === "paragraph")
    .slice(0, 2)
    .map((b) => b.text())
    .join(" ");

/** What the preferences choose, which the other windows follow. */
const prefs = {
  autosave: signal(false),
  inspectorOnTop: signal(true),
  translucent: signal(true),
};

/** Whether the secondary controls window draws its own window buttons (`titleBar.controls`). */
const controlsApp = signal(true);

/** The inspector: a `<Window>` this signal controls. */
const inspectorOpen = signal(false);

function save() {
  if (!edited()) return;
  doc.saved.set(body());
}

function exportDocument() {
  if (doc.exporting() != null) return;
  doc.exporting.set(0);
  const timer = setInterval(() => {
    const next = (doc.exporting() ?? 0) + 0.04;
    if (next < 1) {
      doc.exporting.set(next);
      return;
    }
    clearInterval(timer);
    doc.exporting.set(null);
    toast("Exported", { description: `${doc.title() || "Untitled"}.pdf`, type: "success" });
  }, 60);
}

const toggleInspector = () => inspectorOpen.set(!inspectorOpen());

// `Window.open` returns the window already open under an id, so each opener also brings its window
// back to the front.
function openDocument() {
  Window.open(DocumentWindow, {
    id: "document",
    title: doc.title(),
    defaultSize: { width: 640, height: 560 },
    minSize: { width: 420, height: 360 },
    defaultPosition: "center",
    // The document draws its whole frame: title bar, window buttons and the edges that resize it.
    frame: "none",
    restoreBounds: true,
  }).focus();
}

function openPreferences() {
  Window.open(PreferencesWindow, {
    id: "preferences",
    kind: "dialog",
    parent: "main",
    modal: true,
    title: "Preferences",
    defaultPosition: "parentCenter",
    // As tall as its rows, whatever the platform's fonts.
    sizeToContent: true,
  }).focus();
}

function openPalette() {
  Window.open(PaletteWindow, {
    id: "palette",
    kind: "popup",
    defaultSize: { width: 560, height: 380 },
    defaultPosition: "center",
    // The command's own rounded frame is its whole shape.
    transparent: true,
  }).focus();
}

/** Opens the window whose hidden title bar toggles between system-drawn and app-drawn controls. */
function openControls() {
  Window.open(ControlsWindow, {
    id: "controls",
    title: "Window controls",
    defaultSize: { width: 460, height: 260 },
    defaultPosition: "center",
    titleBar: {
      style: "hidden",
      height: 44,
      controls: controlsApp() ? "app" : "system",
    },
  }).focus();
}

/** A window with a hidden title bar: `titleBar.controls: "app"` hides the system buttons so the
 * app draws `WindowControls`; `"system"` leaves that space to the platform. */
function ControlsWindow() {
  const win = currentWindow();
  effect(() => {
    win.set({
      titleBar: {
        style: "hidden",
        height: 44,
        controls: controlsApp() ? "app" : "system",
      },
    });
  });
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <TitleBar contentStyle={{ paddingStart: mac ? 14 : 12, paddingEnd: mac ? 12 : 0 }}>
        <If when={controlsApp()}>
          <If when={mac}>
            <WindowControls />
          </If>
          <If when={!mac}>
            <WindowControls variant="caption" />
          </If>
        </If>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
            Window controls
          </Text>
        </View>
      </TitleBar>
      <View
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: 24 }}
      >
        <Text
          testID="controls-mode"
          style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}
        >
          {`titleBar.controls: ${controlsApp() ? "app" : "system"}`}
        </Text>
        <Text style={{ fontSize: 13, color: colors.mutedForeground, textAlign: "center" }}>
          {controlsApp()
            ? "The app draws the close, minimize and maximize buttons itself."
            : "The system draws the window buttons; the app's bar leaves their space clear."}
        </Text>
      </View>
      <WindowResizeEdges />
    </View>
  );
}

/** The toggle for `titleBar.controls` and the button that opens its preview window. */
function WindowControlsCard() {
  return (
    <DeskCard
      icon={AppWindow}
      title="Window controls"
      subtitle="titleBar.controls: app or system"
      right={
        <ThemedSwitch
          checked={controlsApp()}
          onCheckedChange={(checked) => controlsApp.set(checked)}
          accessibilityLabel="App-drawn window controls"
        />
      }
    >
      <Text style={{ fontSize: size.body, color: colors.mutedForeground }}>
        {controlsApp()
          ? "The app draws the window buttons with WindowControls."
          : "The system draws the window buttons."}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button variant="secondary" onPress={openControls}>
          Open controls window
        </Button>
      </View>
    </DeskCard>
  );
}

// --- The workspace (the shell's window) ---------------------------------------------------------

/** A tool of the workspace's toolbar: an icon, its name as a tooltip and for screen readers, its
 * shortcut. A tint toggle shows the tool it turns on; one that runs a command stays off. */
function Tool(props: {
  icon: IconNode;
  label: string;
  shortcut?: string;
  on?: boolean;
  onPress: () => void;
}) {
  return (
    <Toggle
      variant="tinted"
      pressed={!!props.on}
      onPressedChange={() => props.onPress()}
      icon={props.icon}
      accessibilityLabel={props.label}
      tooltip={<Tip label={props.label} shortcut={props.shortcut} />}
      // The window's bar is 26 points; the look's default side is the theme's 28.
      style={{ width: 26, height: 26, minWidth: 26, minHeight: 26 }}
    />
  );
}

/** The draft in the workspace: its title, length and opening, and what opens beside it. */
function Draft() {
  return (
    <DeskCard
      icon={FileText}
      title="Draft"
      subtitle="Written in a window of its own"
      right={<Badge tone={edited() ? "warning" : "neutral"}>{edited() ? "Edited" : "Saved"}</Badge>}
    >
      <View style={{ gap: 4 }}>
        <Text
          style={{
            fontSize: 17,
            fontWeight: "600",
            color: colors.foreground,
            numberOfLines: 1,
          }}
        >
          {doc.title() || "Untitled"}
        </Text>
        <Text
          style={{
            fontSize: size.note,
            color: colors.mutedForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {`${words()} words · ${minutes()} min read`}
        </Text>
      </View>
      <Text
        style={{
          fontSize: size.body,
          lineHeight: Math.round(size.body * 1.5),
          color: colors.mutedForeground,
          numberOfLines: 3,
        }}
      >
        {excerpt()}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button onPress={openDocument} icon={FileText}>
          Open document
        </Button>
        <View style={{ flex: 1 }} />
        <Toolbar accessibilityLabel="Window tools">
          <Tool
            icon={PanelLeft}
            label="Inspector"
            shortcut="mod+alt+i"
            on={inspectorOpen()}
            onPress={toggleInspector}
          />
          <Tool
            icon={SlidersHorizontal}
            label="Preferences"
            shortcut="mod+,"
            onPress={openPreferences}
          />
          <Tool icon={Search} label="Commands" shortcut="mod+shift+p" onPress={openPalette} />
        </Toolbar>
      </View>
      {/* Shown while the tool is on; closing the panel turns it off. It closes with this page, too. */}
      <Window
        id="inspector"
        kind="panel"
        title="Inspector"
        parent="main"
        open={inspectorOpen()}
        onOpenChange={({ open }) => inspectorOpen.set(open)}
        defaultSize={{ width: 300, height: 440 }}
        // As tall as its groups; the width stays the reader's.
        sizeToContent="height"
        minSize={{ width: 260, height: 200 }}
        level={prefs.inspectorOnTop() ? "floating" : "normal"}
        backdrop={prefs.translucent() ? "sidebar" : "none"}
        titleBar={{ style: "hidden", height: 40 }}
      >
        <Inspector />
      </Window>
    </DeskCard>
  );
}

/** What each window is: its icon, its name and what kind of window it is. */
const INFO: Record<string, { icon: IconNode; title: () => string; kind: string }> = {
  main: { icon: AppWindow, title: () => "Gallery", kind: "Workspace" },
  inspector: { icon: PanelLeft, title: () => "Inspector", kind: "Floating panel" },
  document: { icon: FileText, title: () => doc.title() || "Untitled", kind: "Document" },
  preferences: { icon: SlidersHorizontal, title: () => "Preferences", kind: "Dialog" },
  palette: { icon: Search, title: () => "Commands", kind: "Command palette" },
};

/** A window's state in a word. */
function stateOf(s: WindowState | null): { label: string; tone: "neutral" | "primary" } {
  if (!s) return { label: "Opening", tone: "neutral" };
  if (s.minimized) return { label: "Minimized", tone: "neutral" };
  if (s.focused) return { label: "Active", tone: "primary" };
  if (s.mode === "fullScreen") return { label: "Full screen", tone: "neutral" };
  if (s.mode === "maximized") return { label: "Maximized", tone: "neutral" };
  return { label: s.visible ? "Open" : "Hidden", tone: "neutral" };
}

/** One of the app's windows: pressed, it comes to the front; its close button (none on the
 * workspace) closes it. */
function WindowRow(props: { win: WindowRef; first: boolean }) {
  const info = () =>
    INFO[props.win.id] ?? { icon: Layers, title: () => props.win.id, kind: "Window" };
  const state = () => stateOf(props.win.state());
  return (
    <Appear>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderTopWidth: props.first ? 0 : 1,
          borderTopColor: colors.line,
        }}
      >
        <Pressable
          testID={`window-${props.win.id}`}
          accessibilityLabel={`${info().title()}, ${state().label}`}
          onPress={() => props.win.focus()}
          style={{
            flex: 1,
            minHeight: size.row,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            paddingHorizontal: 8,
            marginStart: -8,
            borderRadius: 8,
            transitionProperty: "background-color",
            transitionDuration: 120,
          }}
          hoverStyle={{ backgroundColor: colors.accent }}
          activeStyle={{ backgroundColor: alpha(colors.foreground, 0.08) }}
          focusVisibleStyle={{ outlineColor: colors.primaryInk, outlineWidth: 2, outlineOffset: 1 }}
        >
          <If when={!terminal}>
            <ItemMedia variant="icon" style={{ width: size.tile, height: size.tile }}>
              <Icon icon={info().icon} size={size.tile * 0.5} tint={colors.foreground} />
            </ItemMedia>
          </If>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text
              style={{
                fontSize: size.body,
                fontWeight: "500",
                color: colors.foreground,
                numberOfLines: 1,
              }}
            >
              {info().title()}
            </Text>
            <Text style={{ fontSize: size.note, color: colors.mutedForeground, numberOfLines: 1 }}>
              {info().kind}
            </Text>
          </View>
          <Status label={state().label} tone={state().tone} />
        </Pressable>
        {/* A lane of its own, so every row's chip keeps one column. */}
        <View style={{ width: pointer ? 28 : 40, alignItems: "center" }}>
          <If when={!props.win.main}>
            <IconButton
              accessibilityLabel={`Close ${info().title()}`}
              onPress={() => props.win.close()}
              icon={X}
            />
          </If>
        </View>
      </View>
    </Appear>
  );
}

/** A window's row leaving: it fades while the rows under it close up. */
const ROW_EXIT: LayoutAnimationConfig = {
  duration: 220,
  update: { type: "easeInEaseOut" },
  delete: { type: "easeInEaseOut", property: "opacity", duration: 160 },
};

function OpenWindows() {
  // Rows come in with `Appear`; a window that closes (from its row, its own close button or the
  // system) leaves through the commit that removes its row, which this layout animation covers.
  let shown = untracked(windows).map((w) => w.id);
  effect(() => {
    const ids = windows().map((w) => w.id);
    if (shown.some((id) => !ids.includes(id)) && !reduceMotion())
      LayoutAnimation.configureNext(ROW_EXIT);
    shown = ids;
  });
  return (
    <DeskCard
      icon={Layers}
      title="Open windows"
      subtitle={`${pointer ? "Click" : "Tap"} one to bring it to the front`}
      right={<Badge>{`${windows().length} open`}</Badge>}
    >
      <View>
        <Each of={windows()}>{(win, i) => <WindowRow win={win()} first={i() === 0} />}</Each>
      </View>
    </DeskCard>
  );
}

const MODES: readonly { value: WindowMode; label: string }[] = [
  { value: "normal", label: "Window" },
  { value: "maximized", label: "Maximized" },
  { value: "fullScreen", label: "Full screen" },
];

const extent = (s: WindowState | null) =>
  s ? `${Math.round(s.bounds.size.width)} × ${Math.round(s.bounds.size.height)}` : "—";

/** The shell's own window: where it is and how it shows. */
function ThisWindow() {
  const win = currentWindow();
  const state = () => win.state();
  const active = () => state()?.focused !== false;
  // Timers the buttons start, stopped if the page goes first.
  const timers = signal<ReturnType<typeof setTimeout>[]>([]);
  cleanup(() => timers().forEach(clearTimeout));
  const later = (ms: number, f: () => void) => {
    const timer = setTimeout(() => {
      timers.update((list) => list.filter((t) => t !== timer));
      f();
    }, ms);
    timers.update((list) => [...list, timer]);
  };
  const attention = mac ? "Bounce in the Dock" : "Flash the taskbar";
  return (
    <DeskCard
      icon={Monitor}
      title="This window"
      subtitle="Where the shell's window is"
      right={
        <Status
          label={active() ? "Active" : "In the background"}
          tone={active() ? "primary" : undefined}
        />
      }
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        <Stat label="Size" value={extent(state())} style={{ width: "50%" }} />
        <Stat
          label="Position"
          value={
            state()
              ? `${Math.round(state()!.bounds.origin.x)}, ${Math.round(state()!.bounds.origin.y)}`
              : "—"
          }
          style={{ width: "50%" }}
        />
        <Stat
          label="Display"
          value={state()?.display?.name || "—"}
          style={{ width: "50%" }}
          truncate
        />
        <Stat
          label="Scale"
          value={state() ? `${state()!.scaleFactor}×` : "—"}
          style={{ width: "50%" }}
        />
      </View>
      <Tabs
        value={state()?.mode ?? "normal"}
        onValueChange={(mode) => win.setMode(mode as WindowMode)}
      >
        <TabsList fill accessibilityLabel="Window mode">
          <Each of={MODES}>
            {(mode) => <TabsTrigger value={mode().value}>{mode().label}</TabsTrigger>}
          </Each>
        </TabsList>
      </Tabs>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => {
              win.setBounds({ size: { width: 1000, height: 720 }, animated: true });
            }}
          >
            Resize
          </Button>
          <Button variant="secondary" style={{ flex: 1 }} onPress={() => win.center()}>
            Center
          </Button>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => {
              win.minimize();
              later(2000, () => win.restore());
            }}
          >
            Minimize
          </Button>
          <Button
            variant="secondary"
            style={{ flex: 1 }}
            onPress={() => {
              // It shows only while another app is in front.
              toast("Switch to another app", {
                description: mac
                  ? "The Dock icon bounces in 3 seconds"
                  : "The taskbar button flashes in 3 seconds",
                type: "info",
              });
              later(3000, () => win.requestAttention());
            }}
          >
            {attention}
          </Button>
        </View>
      </View>
    </DeskCard>
  );
}

/** Off the desktops: what the demo is, and where it runs. */
function Elsewhere() {
  return (
    <DeskCard icon={Monitor} title="Desktop windows" subtitle="macOS, Windows and Linux">
      <CaptionLine label="On a desktop, the document, its inspector, the preferences and a command palette open in windows of their own." />
    </DeskCard>
  );
}

export function WindowsDemo() {
  // The app's shortcuts, bound while the demo shows.
  if (supported)
    keymap.bind({
      "mod+shift+p": () => openPalette(),
      "mod+,": () => openPreferences(),
      "mod+alt+i": () => toggleInspector(),
    });
  return (
    <DemoPage title="Windows">
      <SystemNote />
      {supported ? (
        <>
          <Draft />
          <WindowControlsCard />
          <OpenWindows />
          <ThisWindow />
        </>
      ) : (
        <Elsewhere />
      )}
      <Toaster />
    </DemoPage>
  );
}

// --- The inspector -------------------------------------------------------------------------------

/** A group of the inspector, under its heading. */
function Group(props: { title: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 12 }} role="group" accessibilityLabel={props.title}>
      <Text
        role="header"
        style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}
      >
        {props.title}
      </Text>
      {props.children}
    </View>
  );
}

/** A label over its control. */
function Labeled(props: { label: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: size.note, color: colors.mutedForeground }}>{props.label}</Text>
      {props.children}
    </View>
  );
}

function Inspector() {
  // The material shows through where the platform has one (macOS and Windows 11); elsewhere the
  // sidebar's color.
  const translucent = () => prefs.translucent() && drawsWindowMaterial;
  return (
    <View
      style={{
        backgroundColor: translucent() ? "transparent" : colors.background,
      }}
    >
      <TitleBar style={{ backgroundColor: "transparent", borderBottomWidth: 0 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>Inspector</Text>
      </TitleBar>
      <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 24 }}>
        <Group title="Document">
          <Labeled label="Title">
            <Input
              value={doc.title()}
              onValueChange={(value) => doc.title.set(value)}
              accessibilityLabel="Title"
              placeholder="Untitled"
            />
          </Labeled>
          <Labeled label="Text size">
            <Tabs value={doc.size()} onValueChange={(v) => doc.size.set(v as TextSize)}>
              <TabsList size="sm" fill accessibilityLabel="Text size">
                <TabsTrigger value="s">Small</TabsTrigger>
                <TabsTrigger value="m">Medium</TabsTrigger>
                <TabsTrigger value="l">Large</TabsTrigger>
              </TabsList>
            </Tabs>
          </Labeled>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 28 }}>
            <Text style={{ flex: 1, fontSize: size.body, color: colors.foreground }}>
              Monospace
            </Text>
            <ThemedSwitch
              checked={doc.mono()}
              onCheckedChange={(checked) => doc.mono.set(checked)}
              accessibilityLabel="Monospace"
            />
          </View>
        </Group>
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <Group title="Statistics">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            <Stat label="Words" value={String(words())} style={{ width: "50%" }} />
            <Stat label="Characters" value={String(body().length)} style={{ width: "50%" }} />
            <Stat label="Reading time" value={`${minutes()} min`} style={{ width: "50%" }} />
            <Stat
              label="Status"
              value={edited() ? "Edited" : "Saved"}
              tone={edited() ? "warning" : undefined}
              style={{ width: "50%" }}
            />
          </View>
        </Group>
        <Button variant="secondary" onPress={openDocument} icon={FileText}>
          Open document
        </Button>
      </View>
    </View>
  );
}

// --- The preferences dialog ----------------------------------------------------------------------

function Preference(props: {
  first?: boolean;
  title: string;
  detail: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const row = plainRow({ first: props.first });
  return (
    <View style={{ ...row, marginHorizontal: 0 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: size.body, color: colors.foreground }}>{props.title}</Text>
        <Text style={{ fontSize: size.note, color: colors.mutedForeground }}>{props.detail}</Text>
      </View>
      <ThemedSwitch
        checked={props.value}
        onCheckedChange={(checked) => props.onChange(checked)}
        accessibilityLabel={props.title}
      />
    </View>
  );
}

function PreferencesWindow() {
  const win = currentWindow();
  return (
    // The window takes this width and the rows' height (`sizeToContent`).
    <View style={{ width: 420, padding: 20, gap: 16, backgroundColor: colors.background }}>
      <View
        style={{
          paddingHorizontal: 14,
          borderRadius: 10,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
        }}
      >
        <Preference
          first
          title="Autosave"
          detail="Saves a moment after you stop typing"
          value={prefs.autosave()}
          onChange={(v) => prefs.autosave.set(v)}
        />
        <Preference
          title="Keep the inspector on top"
          detail="It stays above the document while you write"
          value={prefs.inspectorOnTop()}
          onChange={(v) => prefs.inspectorOnTop.set(v)}
        />
        <Preference
          title="Translucent inspector"
          detail="Lets the desktop show through its background"
          value={prefs.translucent()}
          onChange={(v) => prefs.translucent.set(v)}
        />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
        <Button onPress={() => win.close()}>Done</Button>
      </View>
    </View>
  );
}

// --- The command palette -------------------------------------------------------------------------

interface Action {
  item: CommandItem;
  icon: IconNode;
  run: () => void;
}

const actions = (): Action[] => [
  {
    item: { id: "open", label: "Open Document", group: "Document", keywords: ["window"] },
    icon: FileText,
    run: openDocument,
  },
  {
    item: { id: "save", label: "Save", group: "Document", disabled: !edited() },
    icon: Check,
    run: save,
  },
  {
    item: {
      id: "export",
      label: "Export as PDF",
      group: "Document",
      disabled: doc.exporting() != null,
    },
    icon: Download,
    run: exportDocument,
  },
  {
    item: {
      id: "inspector",
      label: inspectorOpen() ? "Hide Inspector" : "Show Inspector",
      group: "Windows",
      shortcut: "mod+alt+i",
      keywords: ["panel"],
    },
    icon: PanelLeft,
    run: toggleInspector,
  },
  {
    item: {
      id: "preferences",
      label: "Preferences…",
      group: "Windows",
      shortcut: "mod+,",
      keywords: ["settings"],
    },
    icon: SlidersHorizontal,
    run: openPreferences,
  },
  {
    item: {
      id: "center",
      label: "Center the Gallery",
      group: "Windows",
      keywords: ["window", "middle"],
    },
    icon: AppWindow,
    run: () => Window.get("main")?.center(),
  },
];

/** The window backdrop under an in-app material overlay: where the overlay wears a system
 * material, the transparent palette window is blurred behind and nothing else. A window's
 * backdrop belongs to the app, so it is asked for here. Read where the window is drawn. */
function paletteBackdrop() {
  return resolveSurface({ layer: "toast" }).material !== null
    ? ({ backdrop: { material: "blur" } } as const)
    : undefined;
}

function PaletteWindow() {
  const win = currentWindow();
  const query = signal("");
  const run = (id: string) => {
    const action = actions().find((a) => a.item.id === id);
    if (!action) return;
    win.close();
    action.run();
  };
  return (
    // This view carries the window backdrop under an acrylic overlay (a transparent palette window,
    // on the platform whose in-app acrylic is a blurred window behind); the command's frame carries
    // the overlay's own platform props. Every other theme keeps a plain window. No `PopIn`: its
    // overlay fill would be a second layer over the command's own, so the palette window opens
    // without the pop-in motion.
    <View style={{ flex: 1 }} windows={paletteBackdrop()}>
      <Command
        items={actions().map((a) => a.item)}
        query={query()}
        onQueryChange={({ query: next }) => query.set(next)}
        // Escape with an empty query; a click elsewhere closes the window too.
        onCancel={() => win.close()}
        onSelect={(id) => run(id)}
        autoFocus
        placeholder="Search commands…"
        accessibilityLabel="Commands"
        searchAccessibilityLabel="Search commands"
        class="flex-1"
        listClass="flex-1"
        style={{ flex: 1 }}
        empty={<CommandEmpty label="No commands match" />}
        renderItem={(entry) => (
          <CommandRow entry={entry} icon={actions().find((a) => a.item.id === entry.id)?.icon} />
        )}
        footer={
          <View
            style={{
              flexDirection: "row",
              gap: 16,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              paddingHorizontal: 12,
              height: 32,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>↑↓ to move</Text>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>↩ to run</Text>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>esc to close</Text>
          </View>
        }
      />
    </View>
  );
}

// --- The document window -------------------------------------------------------------------------

/** One block of the document, set as a writing app sets it: paragraphs in the reading size with
 * room between them, headings larger and heavier with more room above than below, items after a
 * bullet. Paragraphs and items grow with their text. */
function BlockInput(props: { block: Block; first: boolean }) {
  const font = () => FONT[doc.size()];
  const lineHeight = () => Math.round(font() * 1.6);
  // The text's height, as the input reports it.
  const height = signal(0);
  const text = () => ({
    fontSize: font(),
    lineHeight: lineHeight(),
    fontFamily: doc.mono() ? themeFont.mono : undefined,
    color: colors.foreground,
    selectionColor: colors.primary,
    caretColor: colors.primaryInk,
  });
  const grown = () => Math.max(lineHeight(), height());
  if (props.block.kind === "heading") {
    const heading = () => Math.round(font() * 1.3);
    return (
      <BaseInput
        value={props.block.text()}
        onChange={({ value }) => props.block.text.set(value)}
        accessibilityLabel="Heading"
        style={{
          ...text(),
          fontSize: heading(),
          lineHeight: Math.round(heading() * 1.3),
          fontWeight: "600",
          letterSpacing: -0.2,
          marginTop: props.first ? 0 : Math.round(font() * 1.25),
          marginBottom: Math.round(font() * 0.5),
        }}
      />
    );
  }
  const input = (
    <BaseInput
      multiline
      value={props.block.text()}
      onChange={({ value }) => props.block.text.set(value)}
      onContentSizeChange={({ size: contentSize }) => height.set(contentSize.height)}
      accessibilityLabel={props.block.kind === "item" ? "List item" : "Paragraph"}
      style={{ ...text(), flex: props.block.kind === "item" ? 1 : undefined, height: grown() }}
    />
  );
  if (props.block.kind === "paragraph")
    return <View style={{ marginBottom: Math.round(font() * 0.75) }}>{input}</View>;
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 10,
        paddingStart: 2,
        marginBottom: Math.round(font() * 0.3),
      }}
    >
      {/* The bullet, centered on the item's first line. */}
      <View
        style={{
          width: 5,
          height: 5,
          borderRadius: 2.5,
          marginTop: (lineHeight() - 5) / 2,
          backgroundColor: colors.mutedForeground,
        }}
      />
      {input}
    </View>
  );
}

/** Today in the user's region format. */
const today = () => new Intl.DateTimeFormat(locale(), { dateStyle: "long" }).format(new Date());

function DocumentWindow() {
  const win = currentWindow();
  const active = () => win.state()?.focused ?? true;
  // The window's title and the export's progress on the Dock or the taskbar follow the document.
  effect(() => {
    const share = doc.exporting();
    win.set({
      title: doc.title() || "Untitled",
      progress: share == null ? null : { value: share },
    });
  });
  // Autosave: a moment after the last edit.
  effect(() => {
    if (!prefs.autosave() || !edited()) return;
    const timer = setTimeout(save, 800);
    cleanup(() => clearTimeout(timer));
  });
  return (
    <View
      style={{ flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}
    >
      {/* The title bar: dragging it moves the window, a double click zooms or maximizes it; its
 buttons stay buttons. Its padding is the writing app's own: 14 points before the document's
 name, and the caption buttons flush against the window's corner. */}
      <TitleBar contentStyle={{ paddingStart: 14, paddingEnd: mac ? 10 : 0 }}>
        <If when={mac}>
          <WindowControls />
        </If>
        <View
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            opacity: active() ? 1 : 0.55,
          }}
        >
          <Icon icon={FileText} size={14} tint={colors.mutedForeground} />
          <Text
            style={{
              flexShrink: 1,
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
              numberOfLines: 1,
            }}
          >
            {doc.title() || "Untitled"}
          </Text>
          <If when={edited()}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Edited</Text>
          </If>
        </View>
        <Button size="sm" variant="ghost" disabled={!edited()} onPress={save}>
          Save
        </Button>
        <Button
          size="sm"
          variant="secondary"
          pending={doc.exporting() != null}
          onPress={exportDocument}
          icon={Download}
        >
          Export
        </Button>
        <Toggle
          variant="tinted"
          pressed={inspectorOpen()}
          onPressedChange={toggleInspector}
          icon={PanelLeft}
          accessibilityLabel="Inspector"
          tooltip={<Tip label="Inspector" shortcut="mod+alt+i" />}
          style={{ width: 26, height: 26, minWidth: 26, minHeight: 26 }}
        />
        <If when={!mac}>
          <View style={{ width: 4 }} />
          <WindowControls variant="caption" />
        </If>
      </TitleBar>
      {/* The page: a reading column, its title over the blocks. */}
      <Scroll style={{ flex: 1 }}>
        <View
          style={{ alignItems: "center", paddingHorizontal: 32, paddingTop: 28, paddingBottom: 40 }}
        >
          <View style={{ width: "100%", maxWidth: 640 }}>
            <BaseInput
              value={doc.title()}
              onChange={({ value }) => doc.title.set(value)}
              placeholder="Untitled"
              accessibilityLabel="Title"
              style={{
                fontSize: 26,
                fontWeight: "700",
                letterSpacing: -0.4,
                color: colors.foreground,
                placeholderColor: colors.mutedForeground,
                caretColor: colors.primaryInk,
                selectionColor: colors.primary,
              }}
            />
            <Text
              style={{
                marginTop: 6,
                marginBottom: 20,
                fontSize: 12,
                color: colors.mutedForeground,
                fontVariant: ["tabular-nums"],
              }}
            >
              {`${today()} · ${minutes()} min read`}
            </Text>
            <Each of={doc.blocks}>{(b, i) => <BlockInput block={b()} first={i() === 0} />}</Each>
          </View>
        </View>
      </Scroll>
      <View
        style={{
          height: 28,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 14,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          backgroundColor: colors.muted,
        }}
      >
        <Text
          style={{ fontSize: 11, color: colors.mutedForeground, fontVariant: ["tabular-nums"] }}
        >
          {`${words()} words`}
        </Text>
        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
          {edited() ? "Not saved" : prefs.autosave() ? "Saved automatically" : "Saved"}
        </Text>
        <View style={{ flex: 1 }} />
        <If when={doc.exporting() != null}>
          <Progress value={(doc.exporting() ?? 0) * 100} style={{ width: 96, gap: 2 }}>
            <ProgressLabel style={{ fontSize: 11 }}>Exporting</ProgressLabel>
            <ProgressValue style={{ fontSize: 11 }} />
          </Progress>
        </If>
      </View>
      <WindowResizeEdges />
    </View>
  );
}
