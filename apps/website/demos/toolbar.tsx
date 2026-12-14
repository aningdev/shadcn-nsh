// The official toolbar scene (`references/nsh/website/demos/el-toolbar.tsx`) with this library's
// parts: a formatting bar (undo, the marks, the alignment) over the text it formats, a vertical
// palette of tools beside it, and an inspector logging every edit. One stop of Tab per toolbar;
// its arrows move between the tools.
import { Redo2, Undo2 } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/packages/ui/menu";
import { Toggle, ToggleGroup, toggleLabel } from "@/packages/ui/toggle";
import {
  Toolbar,
  ToolbarGroup,
  ToolbarItem,
  ToolbarOverflow,
  ToolbarSeparator,
} from "@/packages/ui/toolbar";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { labelInk, sectionSurface } from "./look";
import { desktop, Log, Segmented, Split, ui, wide } from "./stage";

type Mark = "bold" | "italic" | "underline";
type Align = "left" | "center" | "right";
type Tool = "select" | "pen" | "shape" | "text";
type Block = "Paragraph" | "Heading" | "Quote";

/** What a formatting bar sets, all at once: undo walks it back and forth. */
type Doc = { marks: Mark[]; align: Align; block: Block };

const marks: { id: Mark; label: string; glyph: string }[] = [
  { id: "bold", label: "Bold", glyph: "B" },
  { id: "italic", label: "Italic", glyph: "I" },
  { id: "underline", label: "Underline", glyph: "U" },
];
const aligns: { id: Align; label: string; glyph: string }[] = [
  { id: "left", label: "Align left", glyph: "⇤" },
  { id: "center", label: "Align center", glyph: "↔" },
  { id: "right", label: "Align right", glyph: "⇥" },
];
const blocks: { value: Block; glyph: string }[] = [
  { value: "Paragraph", glyph: "¶" },
  { value: "Heading", glyph: "H" },
  { value: "Quote", glyph: "“" },
];
/** The alignment in words, for the line under the text. */
const aligned: Record<Align, string> = {
  left: "left aligned",
  center: "centered",
  right: "right aligned",
};
/** The paragraph a formatting bar formats. */
const LINE = "Marks, blocks and alignment, one Tab stop apart.";
const tools: { id: Tool; label: string; glyph: string }[] = [
  { id: "select", label: "Select", glyph: "↖" },
  { id: "pen", label: "Pen", glyph: "✎" },
  { id: "shape", label: "Rectangle", glyph: "▢" },
  { id: "text", label: "Text", glyph: "T" },
];

function App() {
  const on = signal<Mark[]>(["bold"]);
  const align = signal<Align>("left");
  const tool = signal<Tool>("select");
  const history = signal<string[]>([]);
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));
  const edit = (what: string) => {
    history.set([...history(), what]);
    log(what);
  };
  const has = (m: Mark) => on().includes(m);

  // A formatting bar over the text it formats: one document, the states it has had, and the
  // states undone out of it.
  const doc = signal<Doc>({ marks: ["bold"], align: "left", block: "Paragraph" });
  const past = signal<Doc[]>([]);
  const future = signal<Doc[]>([]);
  const blockOpen = signal(false);
  const overflowBlockOpen = signal(false);
  const overflowWidth = signal<"Full" | "300" | "230">("300");
  const lastEdit = signal("no edits");
  const commit = (next: Partial<Doc>, what: string) => {
    past.set([...past(), doc()].slice(-20));
    future.set([]);
    doc.set({ ...doc(), ...next });
    lastEdit.set(what);
  };
  const undo = () => {
    const previous = past().at(-1);
    if (previous === undefined) return;
    future.set([doc(), ...future()]);
    past.set(past().slice(0, -1));
    doc.set(previous);
    lastEdit.set("Undo");
  };
  const redo = () => {
    const next = future()[0];
    if (next === undefined) return;
    past.set([...past(), doc()]);
    future.set(future().slice(1));
    doc.set(next);
    lastEdit.set("Redo");
  };
  const marked = (m: Mark) => doc().marks.includes(m);
  // A block sets the text's size and weight (a heading), its slant (a quote), the line it stands on.
  const set = () => {
    const block = doc().block;
    return {
      color: ui().text,
      textAlign: doc().align,
      fontSize: block === "Heading" ? 22 : 15,
      lineHeight: block === "Heading" ? 30 : 22,
      fontWeight: block === "Heading" || marked("bold") ? "700" : "400",
      fontStyle: block === "Quote" || marked("italic") ? "italic" : "normal",
      textDecorationLine: marked("underline") ? "underline" : "none",
    } as const;
  };
  // A tool in the toggles' look: bare while off, the on fill while pressed, a hover fill, the
  // focus ring; its glyph muted until it is on. A command (undo, clear) is a `Button` in the
  // same look.
  const glyph = (text: string, active: () => boolean) => (
    <Text style={{ ...toggleLabel(), fontWeight: "600" }}>{text}</Text>
  );

  return (
    <DemoPage title="Toolbar">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Tab into a toolbar, then move with the arrow keys; Home and End jump to its ends"
          : "Tap the tools; a screen reader hears each bar as a toolbar"}
      </Text>

      <Split
        gap={14}
        inspector={
          <Log
            title={`${history().length} edits · ${on().join(", ") || "no marks"}, ${align()} · ${tool()}`}
            lines={events()}
            minHeight={76}
          />
        }
      >
        {/* A formatting bar: history, a toggle group of marks (a group of the toolbar), the
            alignment. */}
        <Toolbar accessibilityLabel="Formatting" style={{ alignSelf: "flex-start" }}>
          <ToolbarGroup accessibilityLabel="History">
            <Button
              variant="ghost"
              icon={Undo2}
              accessibilityLabel="Undo"
              disabled={history().length === 0}
              onPress={() => {
                history.set(history().slice(0, -1));
                log("Undo");
              }}
            />
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToggleGroup
            inset={false}
            multiple
            value={on()}
            onValueChange={(next) => {
              const changed = marks.find((m) => next.includes(m.id) !== has(m.id));
              on.set(marks.filter((m) => next.includes(m.id)).map((m) => m.id));
              if (changed) edit(`${changed.label}: ${next.includes(changed.id) ? "on" : "off"}`);
            }}
          >
            {marks.map((m) => (
              <Toggle value={m.id} accessibilityLabel={m.label}>
                {glyph(m.glyph, () => has(m.id))}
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
              if (!chosen) return;
              align.set(chosen.id);
              edit(`${chosen.label}`);
            }}
          >
            {aligns.map((a) => (
              <Toggle value={a.id} accessibilityLabel={a.label}>
                {glyph(a.glyph, () => align() === a.id)}
              </Toggle>
            ))}
          </ToggleGroup>
        </Toolbar>

        <View style={{ flexDirection: "row", gap: 14, alignItems: "stretch" }}>
          {/* A vertical palette: Up and Down move along it. */}
          <Toolbar axis="vertical" accessibilityLabel="Tools" style={{ alignSelf: "flex-start" }}>
            <ToggleGroup
              orientation="vertical"
              inset={false}
              deselectable={false}
              value={[tool()]}
              onValueChange={(next) => {
                const chosen = tools.find((t) => t.id === next[0]);
                if (!chosen) return;
                tool.set(chosen.id);
                log(`Tool: ${chosen.label}`);
              }}
            >
              {tools.map((t) => (
                <Toggle value={t.id} accessibilityLabel={t.label}>
                  {glyph(t.glyph, () => tool() === t.id)}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToolbarSeparator />
            <Button
              variant="ghost"
              accessibilityLabel="Clear canvas"
              onPress={() => log("Clear canvas")}
            >
              {glyph("⌫", () => false)}
            </Button>
          </Toolbar>
          <View style={{ flex: 1, ...sectionSurface({ padded: true }), gap: 6 }}>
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
              One stop of Tab per toolbar; its arrows move between the tools.
            </Text>
            <Text style={{ fontSize: 13, color: ui().muted }}>
              {`Tool: ${tools.find((t) => t.id === tool())!.label}`}
            </Text>
          </View>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="A formatting bar" axis="block">
          <Text style={{ color: ui().muted }}>
            History, the block, the marks, the alignment: a bar of runs, a hairline between them.
            Undo and Redo gray out at the ends of the history; the block is a menu whose trigger is
            one of the bar's items, so the arrows reach it and Space or Return opens it.
          </Text>
          <Toolbar
            accessibilityLabel="Formatting"
            style={{
              alignSelf: "flex-start",
              maxWidth: "100%",
              flexWrap: "wrap",
            }}
          >
            <ToolbarGroup accessibilityLabel="History">
              <Button
                variant="ghost"
                icon={Undo2}
                accessibilityLabel="Undo"
                disabled={past().length === 0}
                onPress={undo}
              />
              <Button
                variant="ghost"
                icon={Redo2}
                accessibilityLabel="Redo"
                disabled={future().length === 0}
                onPress={redo}
              />
            </ToolbarGroup>
            <ToolbarSeparator />
            <Menu open={blockOpen()} onOpenChange={(open) => blockOpen.set(open)}>
              <MenuTrigger>
                <Button
                  variant="ghost"
                  expanded={blockOpen()}
                  accessibilityLabel={`Block: ${doc().block}`}
                >
                  <Text style={{ ...labelInk(blockOpen()), fontSize: 14 }}>
                    {blocks.find((b) => b.value === doc().block)!.glyph}
                  </Text>
                  <If when={wide()}>
                    <Text style={labelInk(blockOpen())}>{doc().block}</Text>
                  </If>
                  <Text
                    style={{
                      fontSize: 9,
                      color: blockOpen() ? ui().text : ui().muted,
                    }}
                  >
                    {blockOpen() ? "▴" : "▾"}
                  </Text>
                </Button>
              </MenuTrigger>
              <MenuContent>
                <MenuLabel>Turn into</MenuLabel>
                <MenuSeparator />
                <MenuRadioGroup
                  value={doc().block}
                  onValueChange={(next) => {
                    const block = blocks.find((b) => b.value === next);
                    if (block) commit({ block: block.value }, `Block: ${block.value}`);
                  }}
                >
                  {blocks.map((b) => (
                    <MenuRadioItem value={b.value} closeOnSelect>
                      {b.value}
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuContent>
            </Menu>
            <ToolbarSeparator />
            <ToggleGroup
              inset={false}
              multiple
              value={doc().marks}
              onValueChange={(next) => {
                const changed = marks.find((m) => next.includes(m.id) !== marked(m.id));
                if (!changed) return;
                commit(
                  { marks: marks.filter((m) => next.includes(m.id)).map((m) => m.id) },
                  `${changed.label}: ${next.includes(changed.id) ? "on" : "off"}`,
                );
              }}
            >
              {marks.map((m) => (
                <Toggle value={m.id} accessibilityLabel={m.label}>
                  {glyph(m.glyph, () => marked(m.id))}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToolbarSeparator />
            <ToggleGroup
              inset={false}
              deselectable={false}
              value={[doc().align]}
              onValueChange={(next) => {
                // Exactly one: the pressed alignment stays pressed.
                const chosen = aligns.find((a) => a.id === next[0]);
                if (!chosen) return;
                commit({ align: chosen.id }, chosen.label);
              }}
            >
              {aligns.map((a) => (
                <Toggle value={a.id} accessibilityLabel={a.label}>
                  {glyph(a.glyph, () => doc().align === a.id)}
                </Toggle>
              ))}
            </ToggleGroup>
          </Toolbar>

          <View
            style={{
              ...sectionSurface({ padded: true }),
              gap: 8,
              ...(doc().block === "Quote"
                ? { borderLeftWidth: 2, borderLeftColor: ui().accent, paddingLeft: 12 }
                : {}),
            }}
          >
            <Text style={set()}>{LINE}</Text>
            <Text style={{ fontSize: 12, color: ui().muted }}>
              {`${doc().block}, ${aligned[doc().align]} · ${doc().marks.join(", ") || "no marks"} · ${lastEdit()} · ${past().length} back, ${future().length} forward`}
            </Text>
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Overflow" axis="block">
          <Text style={{ color: ui().muted }}>
            When the bar holds a ToolbarOverflow, tools wrapped in ToolbarItem measure themselves
            and lower-priority items (or whole unit groups) fold into a menu as space narrows.
          </Text>
          <Segmented
            options={["Full", "300", "230"]}
            value={overflowWidth()}
            onChange={(v) => overflowWidth.set(v as "Full" | "300" | "230")}
          />
          <View
            style={{
              width: overflowWidth() === "Full" ? "100%" : Number(overflowWidth()),
              maxWidth: "100%",
            }}
          >
            <Toolbar accessibilityLabel="Overflow formatting" style={{ alignSelf: "stretch" }}>
              <ToolbarGroup accessibilityLabel="History" fold="none">
                <ToolbarItem
                  priority={4}
                  menu={
                    <MenuItem disabled={past().length === 0} onSelect={undo}>
                      Undo
                    </MenuItem>
                  }
                >
                  <Button
                    variant="ghost"
                    icon={Undo2}
                    accessibilityLabel="Undo"
                    disabled={past().length === 0}
                    onPress={undo}
                  />
                </ToolbarItem>
                <ToolbarItem
                  priority={3}
                  menu={
                    <MenuItem disabled={future().length === 0} onSelect={redo}>
                      Redo
                    </MenuItem>
                  }
                >
                  <Button
                    variant="ghost"
                    icon={Redo2}
                    accessibilityLabel="Redo"
                    disabled={future().length === 0}
                    onPress={redo}
                  />
                </ToolbarItem>
              </ToolbarGroup>
              <ToolbarItem foldable={false}>
                <Menu
                  open={overflowBlockOpen()}
                  onOpenChange={(open) => overflowBlockOpen.set(open)}
                >
                  <MenuTrigger>
                    <Button
                      variant="ghost"
                      expanded={overflowBlockOpen()}
                      accessibilityLabel={`Block: ${doc().block}`}
                    >
                      <Text style={{ ...labelInk(overflowBlockOpen()), fontSize: 14 }}>
                        {blocks.find((b) => b.value === doc().block)!.glyph}
                      </Text>
                      <Text
                        style={{
                          fontSize: 9,
                          color: overflowBlockOpen() ? ui().text : ui().muted,
                        }}
                      >
                        {overflowBlockOpen() ? "▴" : "▾"}
                      </Text>
                    </Button>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuLabel>Turn into</MenuLabel>
                    <MenuSeparator />
                    <MenuRadioGroup
                      value={doc().block}
                      onValueChange={(next) => {
                        const block = blocks.find((b) => b.value === next);
                        if (block) commit({ block: block.value }, `Block: ${block.value}`);
                      }}
                    >
                      {blocks.map((b) => (
                        <MenuRadioItem value={b.value} closeOnSelect>
                          {b.value}
                        </MenuRadioItem>
                      ))}
                    </MenuRadioGroup>
                  </MenuContent>
                </Menu>
              </ToolbarItem>
              <ToolbarGroup accessibilityLabel="Marks" fold="none">
                <ToggleGroup
                  inset={false}
                  multiple
                  value={doc().marks}
                  onValueChange={(next) => {
                    const changed = marks.find((m) => next.includes(m.id) !== marked(m.id));
                    if (!changed) return;
                    commit(
                      { marks: marks.filter((m) => next.includes(m.id)).map((m) => m.id) },
                      `${changed.label}: ${next.includes(changed.id) ? "on" : "off"}`,
                    );
                  }}
                >
                  {marks.map((m) => (
                    <ToolbarItem
                      foldable={m.id !== "bold"}
                      priority={m.id === "italic" ? 5 : 1}
                      menu={
                        <MenuCheckboxItem
                          checked={marked(m.id)}
                          closeOnSelect
                          onCheckedChange={(next) =>
                            commit(
                              {
                                marks: next
                                  ? [...doc().marks, m.id]
                                  : doc().marks.filter((x) => x !== m.id),
                              },
                              `${m.label}: ${next ? "on" : "off"}`,
                            )
                          }
                        >
                          {m.label}
                        </MenuCheckboxItem>
                      }
                    >
                      <Toggle value={m.id} accessibilityLabel={m.label}>
                        {glyph(m.glyph, () => marked(m.id))}
                      </Toggle>
                    </ToolbarItem>
                  ))}
                </ToggleGroup>
              </ToolbarGroup>
              <ToolbarGroup accessibilityLabel="Alignment" priority={2} fold="unit">
                <ToggleGroup
                  inset={false}
                  deselectable={false}
                  value={[doc().align]}
                  onValueChange={(next) => {
                    const align = aligns.find((a) => a.id === next[0]);
                    if (align) commit({ align: align.id }, align.label);
                  }}
                >
                  {aligns.map((a) => (
                    <ToolbarItem
                      menu={
                        <MenuRadioItem
                          value={a.id}
                          checked={doc().align === a.id}
                          closeOnSelect
                          onSelect={() => commit({ align: a.id }, a.label)}
                        >
                          {a.label}
                        </MenuRadioItem>
                      }
                    >
                      <Toggle value={a.id} accessibilityLabel={a.label}>
                        {glyph(a.glyph, () => doc().align === a.id)}
                      </Toggle>
                    </ToolbarItem>
                  ))}
                </ToggleGroup>
              </ToolbarGroup>
              <ToolbarOverflow accessibilityLabel="More formatting" />
            </Toolbar>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
