// The official toggle scene (`references/nsh/website/demos/el-toggle.tsx`) with this library's
// parts: one toolbar of marks (any number at once) and an alignment (exactly one), the text they
// format, a toggle on its own whose star fills on its accent wash, a chooser of the variants and
// the sizes, and a row of tinted chips; an inspector logs what each reported.
import { Star, TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide";
import { signal, Text, View } from "nsh";

import { Toggle, ToggleGroup, toggleLabel, type ToggleVariant } from "@/packages/ui/toggle";
import { Toolbar, ToolbarSeparator } from "@/packages/ui/toolbar";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Split, ui } from "./stage";

type Mark = "bold" | "italic" | "underline";
type Align = "left" | "center" | "right";

const marks: { id: Mark; label: string; glyph: string }[] = [
  { id: "bold", label: "Bold", glyph: "B" },
  { id: "italic", label: "Italic", glyph: "I" },
  { id: "underline", label: "Underline", glyph: "U" },
];
const aligns: { id: Align; label: string; icon: typeof TextAlignStart }[] = [
  { id: "left", label: "Align left", icon: TextAlignStart },
  { id: "center", label: "Align center", icon: TextAlignCenter },
  { id: "right", label: "Align right", icon: TextAlignEnd },
];

/** A row of single-select chips: capsules, one chosen. */
const CHIPS = ["Orbit", "Bounce", "Spring", "Settle", "Ease out"];
const TONES = ["neutral", "primary", "info", "success", "warning", "destructive"] as const;

function App() {
  const on = signal<Mark[]>(["bold"]);
  const align = signal<Align>("left");
  const starred = signal(false);
  const variant = signal<ToggleVariant>("default");
  const size = signal<"sm" | "md" | "lg">("md");
  const chip = signal("Orbit");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));
  const has = (m: Mark) => on().includes(m);

  // A toolbar toggle in the Toggle's own look: bare while off, the on fill while
  // pressed, its label or icon muted until it is on.
  return (
    <DemoPage title="Toggle">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a toggle, or Tab to the toolbar and move with the arrow keys"
          : "Tap a toggle to turn it on or off"}
      </Text>

      <Split
        gap={14}
        inspector={
          <Log
            title={`onChange · ${on().join(", ") || "none"}, ${align()}`}
            lines={events()}
            minHeight={76}
          />
        }
      >
        {/* One toolbar: the marks any number at once, the alignment exactly one. */}
        <Toolbar style={{ alignSelf: "flex-start" }} accessibilityLabel="Formatting">
          <ToggleGroup
            inset={false}
            multiple
            value={on()}
            onValueChange={(next) => {
              on.set(marks.filter((m) => next.includes(m.id)).map((m) => m.id));
              log(`Marks: ${next.length ? next.join(", ") : "none"}`);
            }}
          >
            {marks.map((m) => (
              <Toggle value={m.id} accessibilityLabel={m.label}>
                <Text
                  style={{
                    ...toggleLabel(),
                    fontWeight: m.id === "bold" ? "800" : "500",
                    fontStyle: m.id === "italic" ? "italic" : "normal",
                    textDecorationLine: m.id === "underline" ? "underline" : "none",
                  }}
                >
                  {m.glyph}
                </Text>
              </Toggle>
            ))}
          </ToggleGroup>
          <ToolbarSeparator />
          <ToggleGroup
            inset={false}
            deselectable={false}
            value={[align()]}
            onValueChange={(next) => {
              // Exactly one: the pressed alignment stays pressed.
              const chosen = aligns.find((a) => a.id === next[0]);
              if (chosen) align.set(chosen.id);
              log(`Align: ${chosen?.id ?? align()}`);
            }}
          >
            {aligns.map((a) => (
              <Toggle value={a.id} accessibilityLabel={a.label} icon={a.icon} />
            ))}
          </ToggleGroup>
        </Toolbar>

        {/* The text the toolbar formats: the app reads its own values. */}
        <View style={{ ...sectionSurface({ padded: true }) }}>
          <Text
            style={{
              fontSize: 15,
              lineHeight: 22,
              color: ui().text,
              fontWeight: has("bold") ? "700" : "400",
              fontStyle: has("italic") ? "italic" : "normal",
              textDecorationLine: has("underline") ? "underline" : "none",
              textAlign: align(),
            }}
          >
            The group reports the next value; the app sets it.
          </Text>
        </View>

        {/* A toggle on its own: a star that fills on the accent's wash (`variant="tinted"`), the
            label the word it stands for. A tinted toggle keeps the text's ink in both states. */}
        <Toggle
          text
          variant="tinted"
          icon={Star}
          iconFill
          accessibilityLabel="Star"
          pressed={starred()}
          onPressedChange={(pressed) => {
            starred.set(pressed);
            log(`Star: ${pressed}`);
          }}
          style={{ alignSelf: "flex-start" }}
        >
          <Text style={toggleLabel()}>{starred() ? "Starred" : "Star"}</Text>
        </Toggle>
      </Split>

      <DemoCard>
        <DemoSection title="Variant">
          <ToggleGroup
            inset={false}
            deselectable={false}
            style={{ gap: 8 }}
            value={[variant()]}
            onValueChange={(next) => {
              const chosen = next[0] as ToggleVariant | undefined;
              if (chosen) variant.set(chosen);
              log(`Variant: ${chosen ?? variant()}`);
            }}
          >
            <Toggle variant="default" value="default">
              Ghost
            </Toggle>
            <Toggle variant="outline" value="outline">
              Outline
            </Toggle>
            <Toggle variant="tinted" value="tinted">
              Tinted
            </Toggle>
          </ToggleGroup>
        </DemoSection>
        <DemoSection title="Size">
          <ToggleGroup
            inset={false}
            deselectable={false}
            style={{ gap: 8 }}
            value={[size()]}
            onValueChange={(next) => {
              const chosen = next[0] as "sm" | "md" | "lg" | undefined;
              if (chosen) size.set(chosen);
              log(`Size: ${chosen ?? size()}`);
            }}
          >
            <Toggle size="sm" value="sm">
              Small
            </Toggle>
            <Toggle size="md" value="default">
              Regular
            </Toggle>
            <Toggle size="lg" value="lg">
              Large
            </Toggle>
          </ToggleGroup>
        </DemoSection>
        <DemoSection title="Tone">
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TONES.map((tone) => (
              <Toggle defaultPressed tone={tone}>
                {tone}
              </Toggle>
            ))}
          </View>
        </DemoSection>
        <DemoSection title="Chips">
          <ToggleGroup
            inset={false}
            deselectable={false}
            style={{ gap: 8, flexWrap: "wrap", maxWidth: "100%" }}
            value={[chip()]}
            onValueChange={(next) => {
              // Exactly one: the chosen chip stays chosen.
              if (!next[0]) return;
              chip.set(next[0]);
              log(`Chip: ${next[0]}`);
            }}
          >
            {CHIPS.map((name) => (
              <Toggle variant="tinted" size="lg" value={name} style={{ borderRadius: 999 }}>
                {name}
              </Toggle>
            ))}
          </ToggleGroup>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
