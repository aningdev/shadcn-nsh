// The official toggle scene (`references/nsh/website/demos/el-toggle.tsx`) with this library's
// parts: one toolbar of marks (any number at once) and an alignment (exactly one), the text they
// format, a toggle on its own whose star fills on its accent wash, a chooser of the variants and
// the sizes, and a row of tinted chips; an inspector logs what each reported.
import { Star, TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Toggle, ToggleGroup, toggleLabel, type ToggleVariant } from "@/packages/ui/toggle";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { sectionSurface, toolbarRule } from "./look";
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

function App() {
  const on = signal<Mark[]>(["bold"]);
  const align = signal<Align>("left");
  const starred = signal(false);
  const variant = signal<ToggleVariant>("default");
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
        <ToggleGroup style={{ alignSelf: "flex-start" }}>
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
              icon={a.icon}
            />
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

        {/* A toggle on its own: a star that fills on the accent's wash (`variant="tint"`), the
            label the word it stands for. A tint keeps the text's ink in both states. */}
        <Toggle
          text
          variant="tint"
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
          <Toggle
            variant="tint"
            pressed={variant() === "tint"}
            onPressedChange={() => {
              variant.set("tint");
              log("Variant: tint");
            }}
          >
            Tint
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
                variant="tint"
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
