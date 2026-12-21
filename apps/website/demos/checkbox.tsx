// The official checkbox scene (`references/nsh/website/demos/el-checkbox.tsx`) with this library's
// parts: "Back up everything" checks all three items (a dash while some are), each item is its own
// row, and a disabled setting stands on its own; the inspector says what is checked and the log
// keeps the last three changes. A second card lists the sizes, the round box and the states, every
// one of them a row with its label beside the box.
import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";

import { Checkbox, CheckboxGroup } from "@/packages/ui/checkbox";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection, RowLabel } from "./kit";
import { controlSize, sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";
const items = [
  { id: "photos", label: "Photos", detail: "2,418 items · 6.1 GB" },
  { id: "documents", label: "Documents", detail: "312 files · 840 MB" },
  { id: "messages", label: "Messages", detail: "Attachments included · 1.2 GB" },
];

function ParentRow(props: { detail: () => string }) {
  const row = listRow();
  return (
    <Checkbox parent {...row}>
      <RowDivider row={row} />
      <RowLabel label="Back up everything" detail={props.detail()} strong />
    </Checkbox>
  );
}

function ItemRow(props: { item: (typeof items)[number] }) {
  const row = listRow({ start: controlSize.control + controlSize.gap });
  return (
    <Checkbox value={props.item.id} {...row}>
      <RowDivider row={row} />
      <RowLabel label={props.item.label} detail={props.item.detail} />
    </Checkbox>
  );
}
/** A checkbox on a row of its own, its label beside the box. */
function Row(props: { label: string; detail?: string; first?: boolean; children: JSX.Element }) {
  return (
    <View style={listRow({ first: props.first }).style}>
      {props.children}
      <RowLabel label={props.label} detail={props.detail} />
    </View>
  );
}
function App() {
  const selected = signal<string[]>(["photos"]);
  const events = signal<string[]>([]);
  const log = (e: string) => events.set([e, ...events()].slice(0, 3));
  const allIds = items.map((item) => item.id);
  /** What a group's value is: none, some, or every item. */
  const state = () =>
    selected().length === 0
      ? "unchecked"
      : selected().length === allIds.length
        ? "checked"
        : "partly";
  return (
    <DemoPage title="Checkbox">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a row, or Tab to a checkbox and press Space"
          : "Tap a row: the label toggles it too"}
      </Text>
      <Split
        gap={14}
        inspector={
          <>
            <Panel title="checked · indeterminate">
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`Back up everything: ${state()} · [${selected().join(", ")}]`}
              </Text>
            </Panel>
            <Log title="onValueChange(value)" lines={events()} minHeight={92} />
          </>
        }
      >
        <View style={sectionSurface({ padded: true })}>
          {/* The group owns the chosen items: the parent box is the whole set, each box one item. */}
          <RowGroup>
            <CheckboxGroup
              accessibilityLabel="Back up"
              value={selected()}
              onValueChange={(value) => {
                selected.set(value);
                log(`Back up everything → [${value.join(", ")}]`);
              }}
              allValues={allIds}
            >
              <ParentRow detail={() => `${selected().length} of ${items.length} selected`} />
              {items.map((item) => (
                <ItemRow item={item} />
              ))}
            </CheckboxGroup>
          </RowGroup>
        </View>
        <View style={sectionSurface({ padded: true })}>
          <Checkbox checked disabled {...listRow({ first: true, disabled: true })}>
            <RowLabel label="System settings" detail="Always backed up" />
          </Checkbox>
        </View>
      </Split>
      <DemoCard>
        <DemoSection title="Tile" axis="block">
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Checkbox variant="tile" checked>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: "600", color: ui().text }}>Photos</Text>
                <Text style={{ fontSize: 12, color: ui().muted }}>The whole card is the box</Text>
              </View>
            </Checkbox>
            <Checkbox variant="tile">
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: "600", color: ui().text }}>Videos</Text>
                <Text style={{ fontSize: 12, color: ui().muted }}>Off until you pick it</Text>
              </View>
            </Checkbox>
          </View>
        </DemoSection>
        <DemoSection title="Scale">
          <Row label="Small">
            <Checkbox size="sm" checked />
          </Row>
          <Row label="Regular">
            <Checkbox size="md" checked />
          </Row>
          <Row label="Large">
            <Checkbox size="lg" checked />
          </Row>
        </DemoSection>
        <DemoSection title="Round">
          <Row label="Round">
            <Checkbox round checked />
          </Row>
          <Row label="Off">
            <Checkbox round />
          </Row>
        </DemoSection>
        <DemoSection title="States">
          <Row label="Checked">
            <Checkbox checked />
          </Row>
          <Row label="Indeterminate">
            <Checkbox checked="indeterminate" />
          </Row>
          <Row label="Off">
            <Checkbox />
          </Row>
          <Row label="Checked at first">
            <Checkbox defaultChecked />
          </Row>
          <Row label="Disabled">
            <Checkbox checked disabled />
          </Row>
          <Row label="Disabled">
            <Checkbox disabled />
          </Row>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}
runDemo(App);
