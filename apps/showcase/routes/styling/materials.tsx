// Materials: the current theme's layers over one picture, each saying what this platform draws for
// it, and the dock layer at intensities of its own; then the system's own material behind a whole
// window, in two small windows the app opens: a focus timer (`hud`) and a quick note (`popover`).

import { Pause, Play, RotateCcw } from "lucide";
import { cleanup, effect, type JSX, platform, signal, Text, View } from "nsh";
import { currentWindow, isAvailable, Window } from "nsh/desktop";

import { Button, IconButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { TitleBar } from "@/components/ui/title-bar";
import {
  colors,
  font,
  materialIntensity,
  resolveSurface,
  setMaterialIntensity,
  shape,
  type SurfaceLayerName,
} from "@/lib/ui/theme";

import { DemoCard, DemoPage, DemoRow } from "../../components/kit";
import { materialLines, PatternBackdrop } from "../../components/surfaces";
import { drawsWindowMaterial } from "../../lib/window-backdrop";

/** The layers an app lays over its content. */
const LAYERS: { value: SurfaceLayerName; label: string }[] = [
  { value: "dock", label: "Dock" },
  { value: "modal", label: "Modal" },
  { value: "popover", label: "Popover" },
  { value: "toast", label: "Toast" },
  { value: "tooltip", label: "Tooltip" },
];

/** The dock layer at the intensities an app may ask a surface for itself. */
const DOCK_INTENSITIES = [0, 0.25, 0.5, 0.75, 1] as const;

/** Windows of the app's own: macOS, Windows and Linux. */
const supported = isAvailable && platform.desktop;

/** A focus session, in seconds. */
const SESSION = 25 * 60;

const TILE = { flexGrow: 1, flexBasis: 170, minHeight: 84, padding: 14, gap: 4 } as const;
const INTENSITY_TILE = { flexGrow: 1, flexBasis: 110, minWidth: 0, padding: 12, gap: 3 } as const;

/** One layer tile: its name, its material and what this platform draws for it. */
function LayerTile(props: { layer: SurfaceLayerName; label: string; intensity?: number }) {
  const look = () =>
    resolveSurface({
      layer: props.layer,
      host: "view",
      ...(props.intensity === undefined ? {} : { intensity: props.intensity }),
    });
  return (
    <View
      {...look().platformProps}
      style={[look().materialStyle, props.intensity === undefined ? TILE : INTENSITY_TILE]}
    >
      <Text style={{ fontSize: 14, fontWeight: "600", color: look().ink }}>{props.label}</Text>
      <Each of={materialLines(look())}>
        {(line) => <Text style={{ fontSize: 12, color: look().ink }}>{line()}</Text>}
      </Each>
    </View>
  );
}

function MaterialsCard() {
  // The intensity is the whole app's: leaving the page gives it back to its default.
  cleanup(() => setMaterialIntensity(0.5));
  return (
    <DemoCard title="Materials" subtitle="The current theme's layers over one picture">
      <DemoRow>
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
          {`Material intensity ${materialIntensity().toFixed(2)}`}
        </Text>
        <Slider
          value={materialIntensity()}
          min={0}
          max={1}
          step={0.05}
          onValueChange={(value) => setMaterialIntensity(value as number)}
          accessibilityLabel="Material intensity"
          style={{ flexGrow: 1, flexBasis: 200 }}
        />
      </DemoRow>
      <View style={{ borderRadius: shape.container, overflow: "hidden", padding: 16 }}>
        <PatternBackdrop />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
          <Each of={LAYERS}>
            {(item) => <LayerTile layer={item().value} label={item().label} />}
          </Each>
        </View>
      </View>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        The dock layer at an intensity of its own
      </Text>
      <View style={{ borderRadius: shape.container, overflow: "hidden", padding: 16 }}>
        <PatternBackdrop />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          <Each of={DOCK_INTENSITIES}>
            {(value) => (
              <LayerTile layer="dock" label={`Dock · intensity ${value()}`} intensity={value()} />
            )}
          </Each>
        </View>
      </View>
    </DemoCard>
  );
}

/** A small window's frame: its title bar and its content on one material, which the system draws
 * behind both. Where it draws none, the window is filled. */
function SmallWindow(props: { title: string; width: number; children: JSX.Element }) {
  return (
    <View
      style={{
        width: props.width,
        backgroundColor: drawsWindowMaterial ? "transparent" : colors.background,
      }}
    >
      <TitleBar style={{ backgroundColor: "transparent", borderBottomWidth: 0 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>
          {props.title}
        </Text>
      </TitleBar>
      <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>{props.children}</View>
    </View>
  );
}

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

/** The focus timer: what a `hud` window is for, a readout that floats over other work. */
function TimerWindow() {
  const left = signal(SESSION);
  const running = signal(false);
  effect(() => {
    if (!running()) return;
    const timer = setInterval(() => {
      left.update((seconds) => Math.max(0, seconds - 1));
      if (left() === 0) running.set(false);
    }, 1000);
    cleanup(() => clearInterval(timer));
  });
  return (
    <SmallWindow title="Focus" width={240}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          testID="timer-left"
          style={{
            flex: 1,
            fontSize: 32,
            fontWeight: "600",
            fontFamily: font.mono,
            color: colors.foreground,
          }}
        >
          {clock(left())}
        </Text>
        <IconButton
          variant="secondary"
          icon={running() ? Pause : Play}
          accessibilityLabel={running() ? "Pause the timer" : "Start the timer"}
          disabled={left() === 0}
          onPress={() => running.set(!running())}
        />
        <IconButton
          variant="secondary"
          icon={RotateCcw}
          accessibilityLabel="Reset the timer"
          onPress={() => {
            running.set(false);
            left.set(SESSION);
          }}
        />
      </View>
      <Progress value={(1 - left() / SESSION) * 100} accessibilityLabel="Session" />
    </SmallWindow>
  );
}

/** The quick note: what a `popover` window is for, one small task that closes when it is done. */
function NoteWindow(props: { onSave: (note: string) => void }) {
  const win = currentWindow();
  const draft = signal("");
  return (
    <SmallWindow title="Quick note" width={300}>
      <Input
        multiline
        autoFocus
        value={draft()}
        onValueChange={(value) => draft.set(value)}
        placeholder="Write it down…"
        accessibilityLabel="Note"
      />
      <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 8 }}>
        <Button variant="ghost" onPress={() => win.close()}>
          Cancel
        </Button>
        <Button
          disabled={draft().trim() === ""}
          onPress={() => {
            props.onSave(draft().trim());
            win.close();
          }}
        >
          Save note
        </Button>
      </View>
    </SmallWindow>
  );
}

/** The window materials an app asks for itself, whatever the theme: each window stays up while its
 * signal is on, and closes with this page. */
function WindowsCard() {
  const timer = signal(false);
  const note = signal(false);
  const saved = signal<string | null>(null);
  return (
    <DemoCard
      title="Small windows"
      subtitle="The system's material behind a whole window, chosen by the app in every theme"
    >
      {supported ? (
        <>
          <DemoRow>
            <Button variant="secondary" onPress={() => timer.set(!timer())}>
              {timer() ? "Close focus timer" : "Open focus timer"}
            </Button>
            <Button variant="secondary" onPress={() => note.set(!note())}>
              {note() ? "Close quick note" : "Open quick note"}
            </Button>
          </DemoRow>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
            {saved() === null
              ? 'The timer asks for backdrop="hud", the note for backdrop="popover".'
              : `Saved: ${saved()}`}
          </Text>
          <Window
            id="focus-timer"
            kind="panel"
            title="Focus"
            parent="main"
            open={timer()}
            onOpenChange={({ open }) => timer.set(open)}
            sizeToContent
            resizable={false}
            level="floating"
            backdrop="hud"
            titleBar={{ style: "hidden", height: 40 }}
          >
            <TimerWindow />
          </Window>
          <Window
            id="quick-note"
            kind="panel"
            title="Quick note"
            parent="main"
            open={note()}
            onOpenChange={({ open }) => note.set(open)}
            sizeToContent
            resizable={false}
            activate
            closeOnEscape
            level="floating"
            backdrop="popover"
            titleBar={{ style: "hidden", height: 40 }}
          >
            <NoteWindow onSave={(text) => saved.set(text)} />
          </Window>
        </>
      ) : (
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
          On a desktop, a focus timer and a quick note open here in windows of their own.
        </Text>
      )}
    </DemoCard>
  );
}

export function MaterialsDemo() {
  return (
    <DemoPage title="Materials">
      <MaterialsCard />
      <WindowsCard />
    </DemoPage>
  );
}
