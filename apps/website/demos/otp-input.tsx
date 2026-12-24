// The official one-time code scene (`references/nsh/website/demos/el-otp-input.tsx`) with this
// library's parts: six cells in two groups, a masked switch, a disabled switch, a verdict that
// arrives a moment after the code is complete, Copy the code and Clear; the inspector says what
// the field holds and logs every event. A second card shows the seven verdict tones.
import { cleanup, Clipboard, signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { listRow } from "@/packages/ui/lib/rows";
import { OtpInput } from "@/packages/ui/otp-input";
import { Switch } from "@/packages/ui/switch";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection, RowLabel } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Split, ui } from "./stage";

const CODE = "246810";

/** A switch with its label, the row reversed so the track trails. */
function Option(props: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <Switch
      checked={props.checked}
      onCheckedChange={(checked) => props.onChange(checked)}
      {...listRow({ first: true, style: { flexDirection: "row-reverse" } })}
    >
      <RowLabel label={props.label} />
    </Switch>
  );
}

/** A secondary action beside the code (a sheet's pair on a phone). */
function Action(props: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Button
      variant="secondary"
      onPress={props.onPress}
      disabled={props.disabled}
      style={desktop ? undefined : { flex: 1 }}
    >
      {props.label}
    </Button>
  );
}

function App() {
  const code = signal("");
  const masked = signal(false);
  const disabled = signal(false);
  const status = signal<"typing" | "checking" | "right" | "wrong">("typing");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 6));
  // Checking the code takes a moment, as a server's answer does.
  let check: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => clearTimeout(check));
  const verify = (value: string) => {
    status.set("checking");
    clearTimeout(check);
    check = setTimeout(() => status.set(value === CODE ? "right" : "wrong"), 600);
  };
  const message = () =>
    ({
      typing: { text: `${code().length} of 6 digits`, color: ui().muted },
      checking: { text: "Checking…", color: ui().muted },
      right: { text: "Verified", color: ui().up },
      wrong: { text: "That code is not right", color: ui().down },
    })[status()];

  return (
    <DemoPage title="OTP Input">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click the code and type it, or paste it; Tab reaches it too"
          : "Tap the code to type it, or paste it"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value · masked · disabled">
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {code()
                  ? `value “${masked() ? "•".repeat(code().length) : code()}”`
                  : "value “” (empty)"}
              </Text>
              <Option
                label="Masked"
                checked={masked()}
                onChange={(next) => {
                  masked.set(next);
                  log(next ? "masked: bullets, a secure field" : "masked off");
                }}
              />
              <Option
                label="Disabled"
                checked={disabled()}
                onChange={(next) => {
                  disabled.set(next);
                  log(next ? "disabled: no focus" : "enabled");
                }}
              />
            </Panel>
            <Log
              title="onValueChange · onComplete · onFocus · onBlur"
              lines={events()}
              minHeight={120}
            />
          </>
        }
      >
        <View
          style={{
            ...sectionSurface(),
            padding: desktop ? 20 : 16,
            gap: 16,
            alignItems: "center",
          }}
        >
          <View style={{ gap: 4, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "600", color: ui().text }}>
              Enter the code
            </Text>
            <Text style={{ fontSize: 12, color: ui().muted }}>
              {`We sent it to •••• 4821 (it is ${CODE})`}
            </Text>
          </View>
          <OtpInput
            maxLength={6}
            groups={2}
            value={code()}
            masked={masked()}
            disabled={disabled()}
            onValueChange={(next) => {
              code.set(next);
              status.set("typing");
              log(`onValueChange “${next}”`);
            }}
            onComplete={({ value }) => {
              log(`onComplete “${value}”`);
              verify(value);
            }}
            onFocus={() => log("onFocus")}
            onBlur={() => log("onBlur")}
            accessibilityLabel="Verification code, 6 digits"
            class="flex-row items-center gap-3"
            groupClass="flex-row gap-1.5"
            tone={() =>
              status() === "wrong" ? "destructive" : status() === "right" ? "success" : undefined
            }
          />
          <Text style={{ fontSize: 12, color: message().color }}>{message().text}</Text>
          <View class={desktop ? "flex-row gap-2" : "flex-row gap-2 self-stretch"}>
            <Action
              label="Copy the code"
              onPress={() => {
                Clipboard.writeText(CODE);
                log("copied: paste it into the code");
              }}
            />
            <Action
              label="Clear"
              disabled={code() === ""}
              onPress={() => {
                code.set("");
                status.set("typing");
                log("value set to “”");
              }}
            />
          </View>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Tone">
          {(["neutral", "primary", "info", "warning", "success", "destructive"] as const).map(
            (tone) => (
              <OtpInput
                maxLength={1}
                value="7"
                tone={tone}
                accessibilityLabel={`${tone} tone`}
                class="flex-row"
                groupClass="flex-row"
              />
            ),
          )}
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Sizes">
          <OtpInput size="sm" maxLength={4} accessibilityLabel="Small code" />
          <OtpInput size="md" maxLength={4} accessibilityLabel="md code" />
          <OtpInput size="lg" maxLength={4} accessibilityLabel="Large code" />
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
