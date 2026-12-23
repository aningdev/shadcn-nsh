// A shortcut recorder at work: a group of tab shortcuts, where two rows on the same keys show a
// conflict until one is recorded again, the three variants and the three sizes. The inspector says what each field holds and logs changes.
import type { JSX } from "nsh";
import { keymap, signal, Text, View } from "nsh";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/packages/ui/field";
import { ShortcutInput } from "@/packages/ui/shortcut-input";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const fieldWidth = 152;

function SettingRow(props: {
  label: string;
  detail: string;
  children: JSX.Element;
  error?: string;
}) {
  return (
    <Field orientation="responsive" invalid={props.error !== undefined}>
      <FieldContent>
        <FieldLabel>{props.label}</FieldLabel>
        <FieldDescription>{props.detail}</FieldDescription>
        <FieldError errors={props.error === undefined ? undefined : [{ message: props.error }]} />
      </FieldContent>
      <View style={{ width: desktop ? fieldWidth : "100%" }}>{props.children}</View>
    </Field>
  );
}

const COMMANDS = [
  { name: "New tab", detail: "Opens a new tab", shortcut: "mod+t" },
  { name: "Close tab", detail: "Closes the current tab", shortcut: "mod+w" },
  { name: "Reopen tab", detail: "Brings back the last closed tab", shortcut: "mod+t" },
];

function App() {
  const rows = COMMANDS.map((command) => ({ ...command, keys: signal(command.shortcut) }));
  const events = signal<string[]>([]);
  const labelOf = (keys: string) => (keys ? keymap.label(keys) : "none");
  // The labels, not the texts: `mod+t` and a recorded `cmd+t` are the same keys on a Mac.
  const conflict = (row: (typeof rows)[number]) => {
    const keys = row.keys();
    if (!keys) return undefined;
    const holder = rows.find((other) => other !== row && labelOf(other.keys()) === labelOf(keys));
    return holder && `${labelOf(keys)} is also ${holder.name}`;
  };

  return (
    <DemoPage title="Shortcut Input">
      <Text style={{ color: ui().muted }}>
        Click a field and press the keys. Backspace clears it, Escape leaves it as it was.
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              {rows.map((row) => (
                <Text style={{ fontSize: 13, color: ui().text }}>
                  {`${row.name}: ${row.keys() || "none"}`}
                </Text>
              ))}
            </Panel>
            <Log title="onValueChange(value)" lines={events()} minHeight={92} />
          </>
        }
      >
        <DemoCard>
          <DemoSection title="Settings" axis="block">
            <FieldSet>
              <FieldLegend>Tabs</FieldLegend>
              <FieldGroup>
                {rows.map((row) => (
                  <SettingRow label={row.name} detail={row.detail} error={conflict(row)}>
                    <ShortcutInput
                      value={row.keys()}
                      onValueChange={(value) => {
                        row.keys.set(value);
                        events.set(
                          [`${row.name} → ${value || "cleared"}`, ...events()].slice(0, 5),
                        );
                      }}
                    />
                  </SettingRow>
                ))}
              </FieldGroup>
            </FieldSet>
          </DemoSection>

          <DemoSection title="Variants" axis="block">
            <SettingRow label="Default" detail="The field's fill and edge">
              <ShortcutInput defaultValue="mod+k" />
            </SettingRow>
            <SettingRow label="Soft" detail="A faint fill, no edge at rest">
              <ShortcutInput variant="soft" defaultValue="mod+k" />
            </SettingRow>
            <SettingRow label="Ghost" detail="Nothing at rest">
              <ShortcutInput variant="ghost" defaultValue="mod+k" />
            </SettingRow>
          </DemoSection>

          <DemoSection title="Sizes" axis="block">
            <SettingRow label="Small" detail="As a small button">
              <ShortcutInput size="sm" defaultValue="mod+k" />
            </SettingRow>
            <SettingRow label="Medium" detail="As a button">
              <ShortcutInput size="md" defaultValue="mod+k" />
            </SettingRow>
            <SettingRow label="Large" detail="As a large button">
              <ShortcutInput size="lg" defaultValue="mod+k" />
            </SettingRow>
          </DemoSection>

          <DemoSection title="States" axis="block">
            <SettingRow label="Empty" detail="No shortcut yet">
              <ShortcutInput />
            </SettingRow>
            <SettingRow label="Disabled" detail="Takes no focus and records nothing">
              <ShortcutInput disabled defaultValue="mod+k" />
            </SettingRow>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
