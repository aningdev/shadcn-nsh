// The official switch scene (`references/nsh/website/demos/el-switch.tsx`) with this library's
// parts: three settings, each row the switch itself, the second disabled while the first is off;
// an inspector says what is checked and logs every change. A second card shows the two sizes, a
// switch that keeps its own value, then shadcn's settings row — a `Field` in a row,
// its title and description beside a switch that carries the row's name — and that row in a
// right-to-left app.
import { colors } from "@shadcn-nsh/theme";
import { Check } from "lucide";
import { signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/packages/ui/field";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { Switch } from "@/packages/ui/switch";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection, RowLabel } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

/**
 * A settings row at the call site, as shadcn composes it: a `Field` in a row, its title and its
 * description in `FieldContent` (which takes the room the control leaves), the switch after them.
 * The switch is the control, so it carries the row's title as its name and is read as a switch
 * that is on or off; nothing is pinned to a side, so a right-to-left app puts the switch first.
 */
function SettingRow(props: {
  label: string;
  detail: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel>{props.label}</FieldLabel>
        <FieldDescription>{props.detail}</FieldDescription>
      </FieldContent>
      <Switch
        accessibilityLabel={props.label}
        checked={props.checked}
        disabled={props.disabled}
        onCheckedChange={props.onCheckedChange}
      />
    </Field>
  );
}
/** A switch on a row of its own, its track at the trailing edge. */
function SwitchRow(props: {
  label: string;
  detail: () => string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const row = listRow({
    disabled: () => props.disabled,
    style: { flexDirection: "row-reverse" },
  });
  return (
    <Switch
      checked={props.checked}
      disabled={props.disabled}
      onCheckedChange={props.onCheckedChange}
      {...row}
    >
      <RowDivider row={row} />
      <RowLabel label={props.label} detail={props.detail()} />
    </Switch>
  );
}

function App() {
  const wifi = signal(true);
  const bluetooth = signal(false);
  const ask = signal(true);
  const extract = signal(true);
  const usage = signal(false);
  const iconThumb = signal(true);
  const textThumb = signal(true);
  const events = signal<string[]>([]);
  const change = (name: string, set: (next: boolean) => void) => (checked: boolean) => {
    set(checked);
    events.set([`${name} → ${checked}`, ...events()].slice(0, 3));
  };

  return (
    <DemoPage title="Switch">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a row, or Tab to a switch and press Space"
          : "Tap a row: the label toggles it too"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="checked · disabled">
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`Wi-Fi ${wifi() ? "on" : "off"} · ask ${ask() ? "on" : "off"}`}
                {wifi() ? "" : " (disabled)"}
                {` · Bluetooth ${bluetooth() ? "on" : "off"}`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`extract ${extract() ? "on" : "off"} · usage ${usage() ? "on" : "off"}`}
              </Text>
            </Panel>
            <Log title="onCheckedChange(checked)" lines={events()} minHeight={92} />
          </>
        }
      >
        {/* The row is the switch itself, its track at the trailing edge (`listRow`: the hover
            fill reaching past the content, the keyboard's focus ring, a press that dims). */}
        <View style={sectionSurface({ padded: true })}>
          <RowGroup>
            <SwitchRow
              label="Wi-Fi"
              detail={() => (wifi() ? "Connected to Studio" : "Off")}
              checked={wifi()}
              onCheckedChange={change("Wi-Fi", (next) => wifi.set(next))}
            />
            <SwitchRow
              label="Ask to join networks"
              detail={() => (wifi() ? "Known networks join on their own" : "Turn on Wi-Fi first")}
              checked={ask()}
              disabled={!wifi()}
              onCheckedChange={change("Ask to join", (next) => ask.set(next))}
            />
            <SwitchRow
              label="Bluetooth"
              detail={() => (bluetooth() ? "Discoverable as “Desk”" : "Off")}
              checked={bluetooth()}
              onCheckedChange={change("Bluetooth", (next) => bluetooth.set(next))}
            />
          </RowGroup>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Size">
          <Switch
            accessibilityLabel="Bluetooth, small"
            size="sm"
            checked={bluetooth()}
            onCheckedChange={change("Bluetooth", (next) => bluetooth.set(next))}
          />
          <Switch
            accessibilityLabel="Bluetooth, large"
            size="lg"
            checked={bluetooth()}
            onCheckedChange={change("Bluetooth", (next) => bluetooth.set(next))}
          />
          <Switch
            accessibilityLabel="Bluetooth"
            size="md"
            checked={bluetooth()}
            onCheckedChange={change("Bluetooth", (next) => bluetooth.set(next))}
          />
          <Text style={{ fontSize: 13, color: ui().muted }}>
            Bluetooth {bluetooth() ? "on" : "off"}
          </Text>
        </DemoSection>

        <DemoSection title="Thumb content" axis="block">
          <Switch
            accessibilityLabel="Remember the window size"
            checked={iconThumb()}
            onCheckedChange={iconThumb.set}
            thumbContent={<Icon icon={Check} size={10} tint={colors.foreground} />}
          />
          <Switch
            accessibilityLabel="Show check mark"
            size="lg"
            checked={textThumb()}
            onCheckedChange={textThumb.set}
            thumbContent="✓"
          />
          <Text style={{ fontSize: 13, color: ui().muted }}>
            Text or an element sits on the thumb and travels with it
          </Text>
        </DemoSection>

        <DemoSection title="Its own value" axis="block">
          {/* No `checked`: the switch starts on from `defaultChecked` and keeps what a press makes it. */}
          <Switch
            accessibilityLabel="Remember the window size"
            defaultChecked
            onCheckedChange={change("Remember size", () => {})}
          />
          <Switch
            accessibilityLabel="Reopen recent files"
            onCheckedChange={change("Reopen files", () => {})}
          />
          <Text style={{ fontSize: 13, color: ui().muted }}>
            One starts on; each keeps what a press makes it
          </Text>
        </DemoSection>

        <DemoSection title="Settings rows" axis="block">
          <FieldGroup>
            <SettingRow
              label="Extract text from images"
              detail="Read the text in a screenshot you paste or open."
              checked={extract()}
              onCheckedChange={change("Extract text", (next) => extract.set(next))}
            />
            <SettingRow
              label="Send usage data"
              detail="What you open and for how long. Never what you type."
              checked={usage()}
              onCheckedChange={change("Usage data", (next) => usage.set(next))}
            />
            <SettingRow
              label="Automatic updates"
              detail="Installs a new version while the app is closed."
              checked={false}
              disabled
              onCheckedChange={() => {}}
            />
          </FieldGroup>
        </DemoSection>

        <DemoSection title="Right to left" axis="block">
          {/* The same row in a right-to-left app: the content is still written first and the switch
              after it, and the direction puts them the other way round. */}
          <View style={{ direction: "rtl" }}>
            <SettingRow
              label="Extract text from images"
              detail="Read the text in a screenshot you paste or open."
              checked={extract()}
              onCheckedChange={change("Extract text", (next) => extract.set(next))}
            />
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
