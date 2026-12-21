// The official collapsible scene (`references/nsh/website/demos/el-collapsible.tsx`) with this
// library's parts: a storage summary that opens onto its breakdown, an advanced section that
// opens onto a switch, a trash section whose chevron points down and turns over (`chevron="down"`),
// and an inspector holding which are open and the last four trigger lines.
import { signal, Text, View } from "nsh";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { Switch } from "@/packages/ui/switch";

import { runDemo } from "./demo-entry";
import { DemoPage, RowLabel } from "./kit";
import { controlSize, sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

const USAGE: [string, string][] = [
  ["Photos", "120 GB"],
  ["Apps", "54 GB"],
  ["System", "38 GB"],
];

function KeepOriginalsSwitch(props: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const row = listRow({ style: { flexDirection: "row-reverse" } });
  return (
    <Switch checked={props.checked} onCheckedChange={props.onCheckedChange} {...row}>
      <RowDivider row={row} show={false} />
      <RowLabel
        label="Keep originals"
        detail={props.checked ? "Edits are saved as copies" : "Edits replace the photo"}
      />
    </Switch>
  );
}

function App() {
  const storage = signal(true);
  const advanced = signal(false);
  const trash = signal(false);
  const originals = signal(false);
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 4));

  return (
    <DemoPage title="Collapsible">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a summary, or Tab to it and press Space"
          : "Tap a summary to show its details"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="open">
              <Text style={{ fontSize: 13, color: ui().text }}>
                Storage {storage() ? "open" : "closed"} · Advanced {advanced() ? "open" : "closed"}
              </Text>
              <Text style={{ fontSize: 12, color: ui().muted }}>
                Keep originals {originals() ? "on" : "off"}: kept while collapsed
              </Text>
              <Text style={{ fontSize: 12, color: ui().muted }}>
                Trash {trash() ? "open" : "closed"}: a chevron that points down
              </Text>
            </Panel>
            <Log title="onPress (trigger) → open" lines={events()} minHeight={92} />
          </>
        }
      >
        <View style={sectionSurface({ padded: true })}>
          <RowGroup>
            <Collapsible
              open={storage()}
              onOpenChange={(open) => {
                storage.set(open);
                log(`Storage → ${open ? "open" : "closed"}`);
              }}
            >
              <CollapsibleTrigger>
                <RowLabel label="Storage" detail="212 GB of 256 GB used" />
              </CollapsibleTrigger>
              <CollapsibleContent panel={{ start: controlSize.gap }}>
                {USAGE.map(([name, value]) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      minHeight: controlSize.line,
                    }}
                  >
                    <Text style={{ flex: 1, fontSize: controlSize.label, color: ui().muted }}>
                      {name}
                    </Text>
                    <Text
                      style={{
                        fontSize: controlSize.label,
                        color: ui().muted,
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {value}
                    </Text>
                  </View>
                ))}
              </CollapsibleContent>
            </Collapsible>

            <Collapsible
              open={advanced()}
              onOpenChange={(open) => {
                advanced.set(open);
                log(`Advanced → ${open ? "open" : "closed"}`);
              }}
            >
              <CollapsibleTrigger>
                <RowLabel label="Advanced" detail="Options most people leave alone" />
              </CollapsibleTrigger>
              <CollapsibleContent panel={{ start: controlSize.gap, end: controlSize.gap, gap: 0 }}>
                <RowGroup>
                  <KeepOriginalsSwitch
                    checked={originals()}
                    onCheckedChange={(checked) => originals.set(checked)}
                  />
                </RowGroup>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible
              open={trash()}
              onOpenChange={(open) => {
                trash.set(open);
                log(`Trash → ${open ? "open" : "closed"}`);
              }}
            >
              <CollapsibleTrigger chevron="down">
                <RowLabel label="Trash" detail="Emptied automatically after 30 days" />
              </CollapsibleTrigger>
              <CollapsibleContent panel={{ start: controlSize.gap }}>
                <Text style={{ fontSize: controlSize.label, color: ui().muted }}>
                  Nothing in it.
                </Text>
              </CollapsibleContent>
            </Collapsible>
          </RowGroup>
        </View>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
