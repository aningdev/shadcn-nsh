import { colors } from "@shadcn-nsh/theme";
// Switch: the official gallery's scene (`references/nsh/examples/gallery/demos/Controls.tsx`)
// with this library's parts — settings that take effect at once, two of them needing another on,
// the settings row shadcn composes (a Field in a row with the control), and the sizes.
import { Bell, Hand, HardDrive, type IconNode, MessageCircle, Sparkles } from "lucide";
import { platform, signal, Text, View } from "nsh";

import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/packages/ui/field";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { Switch } from "@/packages/ui/switch";
import { SystemSwitch } from "@/packages/ui/system-switch";

import { Caption, DemoCard, DemoPage, DemoRow, RowLabel } from "../kit";
import { IconTile } from "./apps-shared";
import {
  drawnCaption,
  systemCaption,
  systemLook,
  SystemNote,
  ThemedSwitch,
} from "./system-controls";

const SIZES = ["sm", "default", "lg"] as const;

/**
 * A settings row at the call site, as shadcn composes it: a `Field` in a row, its title and its
 * description in `FieldContent` (which takes the room the control leaves), the switch after them.
 * The switch is the control, so it carries the row's title as its name.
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
      <ThemedSwitch
        accessibilityLabel={props.label}
        checked={props.checked}
        disabled={props.disabled}
        onCheckedChange={props.onCheckedChange}
      />
    </Field>
  );
}

export function SwitchDemo() {
  const notifications = signal(true);
  const badges = signal(true);
  const previews = signal(false);
  const haptics = signal(false);
  const extract = signal(true);
  const usage = signal(false);
  const last = signal("—");
  const switchOn = SIZES.map(() => signal(true));
  const compareOn = signal(true);
  const compareOff = signal(false);
  const compareDisabled = signal(true);

  const change = (name: string, set: (next: boolean) => void) => (checked: boolean) => {
    set(checked);
    last.set(`${name}: ${checked ? "on" : "off"}`);
  };
  const off = "Turn on notifications first";

  return (
    <DemoPage title="Switch" note={() => `Last event: ${last()}`}>
      <SystemNote />
      <DemoCard title="Settings" subtitle="Two groups; two settings need another on">
        {/* Each row is the switch itself, straight in the card's padding, which the
            hover fill reaches into: its icon leads, its track at the trailing edge. */}
        <View>
          <RowGroup>
            <Group first title="Alerts" />
            <Setting
              label="Notifications"
              icon={Bell}
              detail={notifications() ? "Banners, sounds and badges" : "Off"}
              on={notifications()}
              onCheckedChange={change("Notifications", (next) => notifications.set(next))}
            />
            <Setting
              label="Badges"
              icon={Sparkles}
              detail={notifications() ? "The unread count on the icon" : off}
              on={badges()}
              disabled={!notifications()}
              onCheckedChange={change("Badges", (next) => badges.set(next))}
            />
            <Setting
              label="Previews"
              icon={MessageCircle}
              detail={
                notifications()
                  ? previews()
                    ? "The message's text in banners"
                    : "Only who wrote"
                  : off
              }
              on={previews()}
              disabled={!notifications()}
              onCheckedChange={change("Previews", (next) => previews.set(next))}
            />
          </RowGroup>
          <RowGroup>
            <Group title="Device" />
            <Setting
              label="Haptics"
              icon={Hand}
              detail="A tap under the finger as values change"
              on={haptics()}
              onCheckedChange={change("Haptics", (next) => haptics.set(next))}
            />
            <Setting
              label="Low data mode"
              icon={HardDrive}
              detail={usage() ? "Images load at a lower quality" : "Images load in full"}
              on={usage()}
              onCheckedChange={change("Low data mode", (next) => usage.set(next))}
            />
          </RowGroup>
        </View>
        <Caption>
          The settings take effect at once; Badges and Previews need Notifications on
        </Caption>
      </DemoCard>

      <DemoCard
        title="Settings rows"
        subtitle="A field in a row, the control after its description"
      >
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
      </DemoCard>

      <DemoCard
        title="System and drawn"
        subtitle="One value per row; either column changes the other"
      >
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>System</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>On</Text>
              <SystemSwitch
                accessibilityLabel="System on"
                checked={compareOn()}
                onCheckedChange={(checked) => compareOn.set(checked)}
              />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>Off</Text>
              <SystemSwitch
                accessibilityLabel="System off"
                checked={compareOff()}
                onCheckedChange={(checked) => compareOff.set(checked)}
              />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>Disabled</Text>
              <SystemSwitch
                accessibilityLabel="System disabled"
                checked={compareDisabled()}
                disabled
                onCheckedChange={(checked) => compareDisabled.set(checked)}
              />
            </View>
            <Caption>{systemCaption()}</Caption>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Drawn</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>On</Text>
              <Switch
                accessibilityLabel="Drawn on"
                checked={compareOn()}
                onCheckedChange={(checked) => compareOn.set(checked)}
              />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>Off</Text>
              <Switch
                accessibilityLabel="Drawn off"
                checked={compareOff()}
                onCheckedChange={(checked) => compareOff.set(checked)}
              />
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ flex: 1, fontSize: 13, color: colors.foreground }}>Disabled</Text>
              <Switch
                accessibilityLabel="Drawn disabled"
                checked={compareDisabled()}
                disabled
                onCheckedChange={(checked) => compareDisabled.set(checked)}
              />
            </View>
            <Caption>{drawnCaption()}</Caption>
          </View>
        </View>
      </DemoCard>

      <DemoCard title="Sizes" subtitle="sm, default and lg, the track all of the switch">
        <DemoRow>
          <Each of={SIZES}>
            {(size, i) => (
              <View style={{ alignItems: "center", gap: 8 }}>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{size()}</Text>
                <Switch
                  accessibilityLabel={`Switch ${size()}`}
                  size={size()}
                  checked={switchOn[i()]()}
                  onCheckedChange={(checked) => {
                    switchOn[i()].set(checked);
                    last.set(`Switch ${size()}: ${checked ? "on" : "off"}`);
                  }}
                />
              </View>
            )}
          </Each>
        </DemoRow>
      </DemoCard>
    </DemoPage>
  );
}

/**
 * A setting that takes effect at once: the row is the switch, its icon tile leading
 * (lit in the primary while on), its label and detail, the track at the trailing edge; a hairline
 * above all but a group's first row.
 */
function Setting(props: {
  label: string;
  detail: string;
  icon: IconNode;
  on: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const row = listRow({
    disabled: () => props.disabled,
    style: { flexDirection: "row-reverse" },
  });
  const detail = () => (
    <>
      <RowDivider row={row} />
      <RowLabel column="terminal" label={props.label} detail={props.detail} />
      <IconTile
        icon={props.icon}
        size={platform.desktop ? 26 : 32}
        tint={props.on ? colors.primaryInk : colors.mutedForeground}
      />
    </>
  );
  return (
    <If
      when={systemLook()}
      else={
        <Switch
          checked={props.on}
          disabled={props.disabled}
          accessibilityLabel={props.label}
          onCheckedChange={props.onCheckedChange}
          {...row}
        >
          {detail()}
        </Switch>
      }
    >
      <View
        class={row.class}
        style={{ ...row.style, flexDirection: "row", alignItems: "center", gap: 8 }}
      >
        <IconTile
          icon={props.icon}
          size={platform.desktop ? 26 : 32}
          tint={props.on ? colors.primaryInk : colors.mutedForeground}
        />
        <RowLabel column="terminal" label={props.label} detail={props.detail} />
        <SystemSwitch
          checked={props.on}
          disabled={props.disabled}
          accessibilityLabel={props.label}
          onCheckedChange={props.onCheckedChange}
        />
      </View>
    </If>
  );
}

/** A group's heading in the settings list. */
function Group(props: { title: string; first?: boolean }) {
  return (
    <Text
      style={{
        marginTop: props.first ? 0 : 12,
        marginBottom: 2,
        fontSize: 12,
        fontWeight: "600",
        color: colors.mutedForeground,
      }}
    >
      {props.title}
    </Text>
  );
}
