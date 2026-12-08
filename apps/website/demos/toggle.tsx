// The official toggle scene (`references/nsh/website/demos/el-toggle.tsx`) with this library's
// parts: one toolbar of marks (any number at once) and an alignment (exactly one), the text they
// format, and a toggle on its own whose accent tint stands in for the on fill; an inspector logs
// what each reported, and a second card lists the variants and the sizes.
import { alpha, iconSize } from "@shadcn-nsh/theme";
import { Canvas, mount, signal, Text, View } from "nsh";

import { Toggle, ToggleGroup, toggleLabel } from "@/packages/ui/toggle";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { labelInk, sectionSurface, toolbarRule, toolbarTrack } from "./look";
import { desktop, Log, Split, ui } from "./stage";

type Mark = "bold" | "italic" | "underline";
type Align = "left" | "center" | "right";

const marks: { id: Mark; label: string; glyph: string }[] = [
  { id: "bold", label: "Bold", glyph: "B" },
  { id: "italic", label: "Italic", glyph: "I" },
  { id: "underline", label: "Underline", glyph: "U" },
];
const aligns: { id: Align; label: string }[] = [
  { id: "left", label: "Align left" },
  { id: "center", label: "Align center" },
  { id: "right", label: "Align right" },
];

/** Three lines of a paragraph, set as `align` sets them, drawn on a 16-point grid. */
function Lines(props: { align: Align; tint: string; size: number }) {
  return (
    <Canvas
      style={{ pointerEvents: "none", width: props.size, height: props.size }}
      draw={(cx) => {
        cx.scale(props.size / 16, props.size / 16);
        cx.strokeStyle = props.tint;
        cx.lineWidth = 1.6;
        cx.lineCap = "round";
        [12, 7, 10].forEach((w, i) => {
          const x = props.align === "center" ? 8 - w / 2 : props.align === "right" ? 14 - w : 2;
          cx.beginPath();
          cx.moveTo(x, 4 + i * 4);
          cx.lineTo(x + w, 4 + i * 4);
          cx.stroke();
        });
      }}
    />
  );
}

/** A row of single-select chips: capsules, one chosen. */
const CHIPS = ["Orbit", "Bounce", "Spring", "Settle", "Ease out"];

function App() {
  const on = signal<Mark[]>(["bold"]);
  const align = signal<Align>("left");
  const starred = signal(false);
  const variant = signal<"default" | "outline">("default");
  const size = signal<"sm" | "default" | "lg">("default");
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
        <ToggleGroup style={{ ...toolbarTrack(), alignSelf: "flex-start" }}>
          {marks.map((m) => (
            <Toggle
              pressed={has(m.id)}
              accessibilityLabel={m.label}
              onPressedChange={(pressed) => {
                on.set(pressed ? [...on(), m.id] : on().filter((x) => x !== m.id));
                log(`${m.label}: ${pressed}`);
              }}
            >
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
          {/* A rule inside a toggle group, as the official scene draws it: `ToolbarSeparator`
              needs a `Toolbar` above it, so the mark is a view wearing the same rule. */}
          <View style={toolbarRule()} />
          {aligns.map((a) => (
            <Toggle
              pressed={align() === a.id}
              accessibilityLabel={a.label}
              onPressedChange={(pressed) => {
                // Exactly one: the pressed alignment stays pressed.
                if (pressed) align.set(a.id);
                log(`${a.label}: ${pressed}`);
              }}
            >
              <Lines
                align={a.id}
                size={iconSize.md}
                tint={align() === a.id ? ui().text : ui().muted}
              />
            </Toggle>
          ))}
        </ToggleGroup>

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
            Every toggle reports the value it asks for; the app passes it back.
          </Text>
        </View>

        {/* A toggle on its own, with a label: the toggles' look, a favorite's accent tint in
            place of the on fill (`pressedStyle`). */}
        <Toggle
          text
          pressed={starred()}
          onPressedChange={(pressed) => {
            starred.set(pressed);
            log(`Star: ${pressed}`);
          }}
          style={{ alignSelf: "flex-start" }}
          pressedStyle={{
            backgroundColor: alpha(ui().accent, 0.12),
            borderColor: alpha(ui().accent, 0.3),
          }}
        >
          <Text style={{ ...labelInk(starred()), color: starred() ? ui().accent : ui().muted }}>
            {starred() ? "★" : "☆"}
          </Text>
          <Text style={labelInk(starred())}>{starred() ? "Starred" : "Star"}</Text>
        </Toggle>
      </Split>

      <DemoCard>
        <DemoSection title="Variant">
          <Toggle
            variant="default"
            pressed={variant() === "default"}
            onPressedChange={() => {
              variant.set("default");
              log("Variant: default");
            }}
          >
            Ghost
          </Toggle>
          <Toggle
            variant="outline"
            pressed={variant() === "outline"}
            onPressedChange={() => {
              variant.set("outline");
              log("Variant: outline");
            }}
          >
            Outline
          </Toggle>
        </DemoSection>
        <DemoSection title="Size">
          <Toggle
            size="sm"
            pressed={size() === "sm"}
            onPressedChange={() => {
              size.set("sm");
              log("Size: sm");
            }}
          >
            Small
          </Toggle>
          <Toggle
            size="default"
            pressed={size() === "default"}
            onPressedChange={() => {
              size.set("default");
              log("Size: default");
            }}
          >
            Regular
          </Toggle>
          <Toggle
            size="lg"
            pressed={size() === "lg"}
            onPressedChange={() => {
              size.set("lg");
              log("Size: lg");
            }}
          >
            Large
          </Toggle>
        </DemoSection>
        <DemoSection title="Chips">
          <ToggleGroup inset={false} style={{ gap: 8, flexWrap: "wrap", maxWidth: "100%" }}>
            {CHIPS.map((name) => (
              <Toggle
                variant="outline"
                size="lg"
                pressed={chip() === name}
                style={{ borderRadius: 999 }}
                onPressedChange={(pressed) => {
                  // Exactly one: the chosen chip stays chosen.
                  if (pressed) chip.set(name);
                  log(`Chip: ${name}`);
                }}
              >
                {name}
              </Toggle>
            ))}
          </ToggleGroup>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
