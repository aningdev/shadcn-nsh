// SystemSwitch: the system's switch where there is one (iOS, Android), this library's `Switch`
// everywhere else, behind one set of props. The demos run on the web, where there is no system
// control, so this page draws the fallback — and says so, because that is the point of the
// component: the same code, the system's control on a phone.
import { signal, Text, View } from "nsh";

import { Field, FieldContent, FieldDescription, FieldLabel } from "@/packages/ui/field";
import { SystemSwitch } from "@/packages/ui/system-switch";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

/** A settings row: the title and its description, then the switch that carries the row's name. */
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
      <SystemSwitch
        accessibilityLabel={props.label}
        checked={props.checked}
        disabled={props.disabled}
        onCheckedChange={props.onCheckedChange}
      />
    </Field>
  );
}

function App() {
  const wifi = signal(true);
  const bluetooth = signal(false);
  const ask = signal(true);
  const events = signal<string[]>([]);
  const change = (name: string, set: (next: boolean) => void) => (checked: boolean) => {
    set(checked);
    events.set([`${name} → ${checked}`, ...events()].slice(0, 3));
  };

  return (
    <DemoPage title="SystemSwitch">
      <Text style={{ color: ui().muted }}>
        {`${desktop ? "This machine has no system switch" : "This platform has no system switch"}: the fallback is drawn. On iOS and Android the same code draws the system's switch.`}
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
            </Panel>
            <Log title="onCheckedChange(checked)" lines={events()} />
          </>
        }
      >
        <DemoSection title="Settings rows" axis="block">
          <SettingRow
            label="Wi-Fi"
            detail="Join networks you have used before."
            checked={wifi()}
            onCheckedChange={change("Wi-Fi", wifi.set)}
          />
          <SettingRow
            label="Ask to join networks"
            detail="Off: known networks are joined automatically."
            checked={ask()}
            onCheckedChange={change("ask", ask.set)}
            disabled={!wifi()}
          />
          <SettingRow
            label="Bluetooth"
            detail="Pair with nearby devices."
            checked={bluetooth()}
            onCheckedChange={change("Bluetooth", bluetooth.set)}
          />
        </DemoSection>

        <DemoCard>
          <DemoSection title="Alone">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <SystemSwitch
                accessibilityLabel="Reduce motion"
                checked={bluetooth()}
                onCheckedChange={change("motion", bluetooth.set)}
              />
              <Text style={{ fontSize: 14, color: ui().text }}>Reduce motion</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <SystemSwitch
                accessibilityLabel="Reduce motion, large"
                size="lg"
                checked={bluetooth()}
                onCheckedChange={change("motion", bluetooth.set)}
              />
              <Text style={{ fontSize: 14, color: ui().text }}>Reduce motion (large)</Text>
            </View>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
