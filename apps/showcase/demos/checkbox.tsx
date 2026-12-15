import { colors, font } from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
// Checkbox: the official gallery's five scenes (`references/nsh/examples/gallery/demos/Controls.tsx`,
// `Filter`, `Checklist`, `Consent`, `Channels`, `BoxStates`) with this library's parts — a filter whose
// "Select all" shows a partial selection, a checklist that fades the tasks done, consent rows where
// the necessary one stays on, choice cards whose whole surface is the box, and the sizes and states.
import { Bell, FileText, MessageSquare } from "lucide";
import type { JSX } from "nsh";
import { computed, platform, signal, Text, View } from "nsh";

import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { Checkbox, CheckboxGroup } from "@/packages/ui/checkbox";
import { listRow, RowDivider, RowGroup } from "@/packages/ui/lib/rows";
import { Progress } from "@/packages/ui/progress";

import { Caption, DemoCard, DemoPage } from "../kit";
import { controlSize, narrowWindow } from "../look";

/** A row's label, with a quieter line under it when there is one (`strong`: the row that leads others). */
function RowLabel(props: { label: string; detail?: string; strong?: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: platform.desktop ? 96 : undefined, gap: 2 }}>
      <Text
        style={{
          flexShrink: 0,
          fontSize: controlSize.label,
          fontWeight: props.strong ? font.weight("title") : font.weight("body"),
          color: colors.foreground,
        }}
      >
        {props.label}
      </Text>
      {props.detail ? (
        <Text
          style={{ flexShrink: 1, fontSize: controlSize.detail, color: colors.mutedForeground }}
        >
          {props.detail}
        </Text>
      ) : null}
    </View>
  );
}

const KINDS = [
  { name: "Photos", count: 1204 },
  { name: "Videos", count: 86 },
  { name: "Screenshots", count: 312 },
  { name: "Live Photos", count: 48 },
];

const TASKS = [
  "Freeze the API",
  "Write the release notes",
  "Record the compatibility baseline",
  "Tag the release",
  "Announce it",
];

const COOKIES = [
  { name: "Necessary", detail: "Signing in, security and your settings", required: true },
  { name: "Analytics", detail: "Which pages are visited, counted without who visited them" },
  { name: "Personalization", detail: "Remembers your region and the layout you chose" },
  { name: "Marketing", detail: "Shows our offers on other sites" },
];

const CHANNELS: { name: string; detail: string; icon: typeof Bell; disabled?: boolean }[] = [
  { name: "Push", detail: "As it happens", icon: Bell },
  { name: "Email", detail: "A daily digest", icon: FileText },
  { name: "SMS", detail: "Add a number first", icon: MessageSquare, disabled: true },
];

const SIZES = [
  { name: "Small", size: "sm" as const, scale: 0.8 },
  { name: "Regular", size: "default" as const, scale: 1 },
  { name: "Large", size: "lg" as const, scale: 1.25 },
];

const count = (n: number) => n.toLocaleString("en-US");

/** A choice card: the whole surface is the box, in its corner. */
function Tile(props: {
  name: string;
  detail: string;
  on: boolean;
  disabled?: boolean;
  icon?: JSX.Element;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Checkbox
      variant="tile"
      checked={props.on}
      disabled={props.disabled}
      onCheckedChange={(checked) => props.onChange(checked === true)}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        {props.icon}
        <Text
          style={{
            marginTop: props.icon ? 6 : 0,
            fontSize: controlSize.label,
            fontWeight: "600",
            color: colors.foreground,
          }}
        >
          {props.name}
        </Text>
        <Text style={{ fontSize: controlSize.detail, color: colors.mutedForeground }}>
          {props.detail}
        </Text>
      </View>
    </Checkbox>
  );
}

function FilterParent() {
  const row = listRow();
  return (
    <Checkbox parent {...row}>
      <RowDivider row={row} />
      <RowLabel label="Select all" strong />
    </Checkbox>
  );
}

function FilterRow(props: { kind: (typeof KINDS)[number] }) {
  const row = listRow({ start: controlSize.control + controlSize.gap });
  return (
    <Checkbox value={props.kind.name} {...row}>
      <RowDivider row={row} />
      <Text style={{ flex: 1, fontSize: controlSize.label, color: colors.foreground }}>
        {props.kind.name}
      </Text>
      <Text
        style={{
          fontSize: controlSize.detail,
          color: colors.mutedForeground,
          fontVariant: ["tabular-nums"],
        }}
      >
        {count(props.kind.count)}
      </Text>
    </Checkbox>
  );
}

function TaskRow(props: { task: string; done: boolean; onChange: (checked: boolean) => void }) {
  const row = listRow();
  return (
    <Checkbox round checked={props.done} onCheckedChange={props.onChange} {...row}>
      <RowDivider row={row} />
      <Text
        style={{
          flex: 1,
          fontSize: controlSize.label,
          color: props.done ? colors.mutedForeground : colors.foreground,
          textDecorationLine: props.done ? "line-through" : "none",
        }}
      >
        {props.task}
      </Text>
    </Checkbox>
  );
}

function ConsentRow(props: {
  cookie: (typeof COOKIES)[number];
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const row = listRow({
    disabled: () => props.cookie.required,
    style: { alignItems: "flex-start" },
  });
  return (
    <Checkbox
      checked={props.checked}
      disabled={props.cookie.required}
      onCheckedChange={props.onChange}
      {...row}
    >
      <RowDivider row={row} />
      <RowLabel
        label={props.cookie.required ? `${props.cookie.name} (always on)` : props.cookie.name}
        detail={props.cookie.detail}
      />
    </Checkbox>
  );
}

/** A checkbox of the sizes card: its label beside the box, no row of its own. */
function Inline(props: {
  label: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  onChange?: (checked: boolean) => void;
}) {
  return (
    <Checkbox
      checked={props.indeterminate ? "indeterminate" : props.checked}
      disabled={props.disabled}
      size={props.size}
      onCheckedChange={(checked) => props.onChange?.(checked === true)}
      style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 }}
      hoverStyle={{ opacity: 0.85 }}
    >
      <Text style={{ fontSize: controlSize.label, color: colors.foreground }}>{props.label}</Text>
    </Checkbox>
  );
}

export function CheckboxDemo() {
  const last = signal("—");
  const shown = signal<string[]>(["Photos", "Videos", "Live Photos"]);
  const done = signal<string[]>(["Freeze the API", "Write the release notes"]);
  const allowed = signal<string[]>(["Analytics"]);
  const saved = signal(false);
  const channels = signal<string[]>(["Push"]);
  const sizes = signal<string[]>(["Regular"]);

  const total = computed(() =>
    KINDS.filter((k) => shown().includes(k.name)).reduce((n, k) => n + k.count, 0),
  );

  const hasTask = (task: string) => done().includes(task);
  const left = () => TASKS.length - done().length;

  const hasCookie = (name: string) => allowed().includes(name);
  const setAllowed = (next: string[]) => {
    allowed.set(next);
    saved.set(false);
  };

  const hasChannel = (name: string) => channels().includes(name);
  const hasSize = (name: string) => sizes().includes(name);

  return (
    <DemoPage title="Checkbox" note={() => last()}>
      <DemoCard title="Filter" subtitle="“Select all” shows a partial selection">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ flex: 1, fontSize: controlSize.detail, color: colors.mutedForeground }}>
            Which kinds of items to show
          </Text>
          <Badge>{`${shown().length} of ${KINDS.length}`}</Badge>
        </View>
        <View>
          <RowGroup>
            {/* One group owns the filter: its `parent` row stands for every kind at once. */}
            <CheckboxGroup
              accessibilityLabel="Kinds of item"
              value={shown()}
              onValueChange={(value) => {
                shown.set(value);
                last.set(`${value.length} of ${KINDS.length} shown`);
              }}
              allValues={KINDS.map((k) => k.name)}
            >
              <FilterParent />
              <Each of={KINDS}>{(kind) => <FilterRow kind={kind()} />}</Each>
            </CheckboxGroup>
          </RowGroup>
        </View>
        <Caption>{shown().length ? `Showing ${count(total())} items` : "Nothing to show"}</Caption>
      </DemoCard>

      <DemoCard title="Checklist" subtitle="A task done fades back; the bar fills">
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ flex: 1, fontSize: controlSize.detail, color: colors.mutedForeground }}>
            What the release needs
          </Text>
          <Badge
            tone={left() === 0 ? "success" : "neutral"}
          >{`${done().length} of ${TASKS.length}`}</Badge>
        </View>
        <View>
          <RowGroup>
            <Each of={TASKS} key="index">
              {(task) => (
                <TaskRow
                  task={task()}
                  done={hasTask(task())}
                  onChange={(checked) => {
                    done.set(checked ? [...done(), task()] : done().filter((t) => t !== task()));
                    last.set(`${task()}: ${checked ? "done" : "to do"}`);
                  }}
                />
              )}
            </Each>
          </RowGroup>
        </View>
        <Progress
          value={(done().length / TASKS.length) * 100}
          height={4}
          accessibilityLabel="Release readiness"
        />
        <Caption>{left() === 0 ? "Ready to ship" : `${left()} to go before the release`}</Caption>
      </DemoCard>

      <DemoCard title="Consent" subtitle="A description each; the necessary one stays on">
        <View>
          <RowGroup>
            <Each of={COOKIES} key="index">
              {(cookie) => (
                <ConsentRow
                  cookie={cookie()}
                  checked={cookie().required || hasCookie(cookie().name)}
                  onChange={(checked) => {
                    setAllowed(
                      checked
                        ? [...allowed(), cookie().name]
                        : allowed().filter((n) => n !== cookie().name),
                    );
                    last.set(`${cookie().name}: ${checked}`);
                  }}
                />
              )}
            </Each>
          </RowGroup>
        </View>
        <View style={{ flexDirection: "row", gap: controlSize.gap }}>
          <Button
            variant="secondary"
            size="sm"
            style={{ flex: 1 }}
            onPress={() => {
              setAllowed(COOKIES.filter((c) => !c.required).map((c) => c.name));
              last.set("Consent: all accepted");
            }}
          >
            Accept all
          </Button>
          <Button
            size="sm"
            style={{ flex: 1 }}
            disabled={saved()}
            onPress={() => {
              saved.set(true);
              last.set(`Consent: ${allowed().join(", ") || "necessary only"}`);
            }}
          >
            {saved() ? "Saved" : "Save choices"}
          </Button>
        </View>
      </DemoCard>

      <DemoCard title="Choice cards" subtitle="The whole card is the checkbox">
        <View style={{ flexDirection: narrowWindow() ? "column" : "row", gap: 8 }}>
          <Each of={CHANNELS}>
            {(channel) => (
              <Tile
                name={channel().name}
                detail={channel().detail}
                on={hasChannel(channel().name)}
                disabled={channel().disabled}
                icon={
                  <Icon
                    icon={channel().icon}
                    size={18}
                    tint={hasChannel(channel().name) ? colors.primaryInk : colors.mutedForeground}
                  />
                }
                onChange={(checked) => {
                  channels.set(
                    checked
                      ? [...channels(), channel().name]
                      : channels().filter((n) => n !== channel().name),
                  );
                  last.set(`${channel().name}: ${checked}`);
                }}
              />
            )}
          </Each>
        </View>
        <Caption>
          {channels().length
            ? `Notifying you by ${channels().join(" and ").toLowerCase()}`
            : "No notifications"}
        </Caption>
      </DemoCard>

      <DemoCard title="Sizes and states" subtitle="Three sizes; disabled in every state">
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            columnGap: 20,
            rowGap: 6,
          }}
        >
          <Each of={SIZES}>
            {(z) => (
              <Inline
                label={z().name}
                size={z().size}
                checked={hasSize(z().name)}
                onChange={(checked) => {
                  sizes.set(
                    checked ? [...sizes(), z().name] : sizes().filter((n) => n !== z().name),
                  );
                  last.set(`${z().name}: ${checked}`);
                }}
              />
            )}
          </Each>
        </View>
        <View style={{ height: 1, backgroundColor: colors.line }} />
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            columnGap: 20,
            rowGap: 6,
          }}
        >
          <Inline label="Unavailable" checked={false} disabled />
          <Inline label="Required" checked disabled />
          <Inline label="Partly set" checked={false} indeterminate disabled />
        </View>
        <Caption>Hover and Tab to each: the disabled ones take neither</Caption>
      </DemoCard>
    </DemoPage>
  );
}
