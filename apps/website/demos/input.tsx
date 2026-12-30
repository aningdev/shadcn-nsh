// The official input scene (`references/nsh/website/demos/el-input.tsx`) with this library's
// parts: a name (controlled, 20 characters at most), a password (masked) the name's Return goes
// to, its strength meter and the rules it ticks, notes (multiline, its box as tall as its text),
// and a sign-in button whose result the inspector shows. A second card is a sign-in form as an app
// writes one: an address (no capital, no correction, the email keyboard), a current password and a
// one-time code, each told to autofill what it holds, with Return walking the chain to its end. Two
// more list the read only, the invalid and the disabled field, and the same states on a multiline
// one.
import { alpha } from "@shadcn-nsh/theme";
import { Check } from "lucide";
import type { InputRef, JSX } from "nsh";
import { signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import { Input } from "@/packages/ui/input";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { buttonStyle, desktop, Panel, Split, ui } from "./stage";

/** What the notes start with: long enough that their box is taller than the field's least. */
const NOTE =
  "Bring the signed copy on Friday, and the notebook from the drawer beside it so the two can be compared.";

/** What a password is asked for, and how it is scored: one point per rule it meets. */
const PASSWORD_RULES = [
  { label: "8 or more characters", test: (value: string) => value.length >= 8 },
  {
    label: "Upper and lower case",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  { label: "A number", test: (value: string) => /\d/.test(value) },
  { label: "A symbol", test: (value: string) => /[^\w\s]/.test(value) },
];
const STRENGTH_WORDS = ["Empty", "Weak", "Fair", "Good", "Strong"];

/** A password's score: nothing typed is nothing met. */
function strength(value: string): number {
  return value === "" ? 0 : PASSWORD_RULES.filter((rule) => rule.test(value)).length;
}

/**
 * Four segments that fill as the password takes on what it needs, the word for how far it got, and
 * the rules beneath, each a dot until it is met and then a tick in the tone that says it is.
 */
function Strength(props: { value: string }) {
  const score = () => strength(props.value);
  const tone = () => [ui().muted, ui().danger, ui().warn, ui().info, ui().up][score()];
  return (
    <View style={{ gap: 8, paddingTop: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, flexDirection: "row", gap: 4 }}>
          <Each of={[0, 1, 2, 3]}>
            {(step) => (
              <View
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: step() < score() ? tone() : alpha(ui().text, 0.1),
                }}
              />
            )}
          </Each>
        </View>
        <Text
          style={{
            width: 52,
            textAlign: "right",
            fontSize: 13,
            fontWeight: "500",
            color: tone(),
          }}
        >
          {STRENGTH_WORDS[score()]}
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 6 }}>
        <Each of={PASSWORD_RULES}>
          {(rule) => {
            const met = () => rule().test(props.value);
            return (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5, minWidth: 140 }}>
                <If
                  when={met()}
                  else={
                    <View
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: ui().muted,
                        marginHorizontal: 4,
                      }}
                    />
                  }
                >
                  <Icon icon={Check} size={12} tint={ui().up} />
                </If>
                <Text style={{ fontSize: 12, color: met() ? ui().text : ui().muted }}>
                  {rule().label}
                </Text>
              </View>
            );
          }}
        </Each>
      </View>
    </View>
  );
}

/** A label above its field, and what describes it below. */
function Field(props: { label: string; children: JSX.Element; after?: JSX.Element }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, color: ui().muted }}>{props.label}</Text>
      {props.children}
      {props.after}
    </View>
  );
}

function App() {
  const name = signal("");
  const password = signal("");
  const notes = signal(NOTE);
  const submitted = signal("");
  const email = signal("ada@example.com");
  const secret = signal("");
  const code = signal("");
  let passwordInput!: InputRef;
  let secretInput!: InputRef;
  let codeInput!: InputRef;
  const signIn = () => submitted.set(`Signed in as ${name() || "nobody"}`);
  const verify = () => submitted.set(`Signed in as ${email()}`);

  return (
    <DemoPage title="Input">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Tab moves between the fields; Return in the name goes to the password"
          : "Tap a field to type; Return in the name goes to the password"}
      </Text>

      <Split
        width={340}
        gap={16}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>
                {`name ${name() ? `“${name()}”` : "—"}`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {`password ${password().length} characters`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {`notes ${notes().length} characters`}
              </Text>
            </Panel>
            <Panel title="onSubmit" grow>
              <Text style={{ fontSize: 13, color: ui().accent }}>{submitted()}</Text>
            </Panel>
          </>
        }
      >
        <View style={{ gap: 16 }}>
          <Field
            label="Name (controlled, maxLength 20)"
            after={
              <Text style={{ fontSize: 12, color: ui().muted }}>{`${name().length} / 20`}</Text>
            }
          >
            <Input
              value={name()}
              onValueChange={(value) => name.set(value)}
              placeholder="Ada Lovelace"
              maxLength={20}
              returnKeyType="next"
              onSubmit={() => passwordInput.focus()}
            />
          </Field>
          <Field label="Password" after={<Strength value={password()} />}>
            <Input
              ref={passwordInput}
              value={password()}
              onValueChange={(value) => password.set(value)}
              masked
              returnKeyType="done"
              onSubmit={signIn}
            />
          </Field>
          <Field label="Notes (multiline, as tall as its text)">
            <Input
              multiline
              grow
              value={notes()}
              onValueChange={(value) => notes.set(value)}
              placeholder="Anything else?"
            />
          </Field>
          <Button
            variant="default"
            disabled={password().length === 0}
            onPress={signIn}
            style={buttonStyle({ marginTop: 4 })}
          >
            Sign in
          </Button>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Autofill and the Return chain" axis="block">
          <View style={{ gap: 16 }}>
            {/* An address, not a sentence: the email keyboard, no capital and no correction,
                autofill told what it is, and Return going to the next field. */}
            <Field label="Email">
              <Input
                value={email()}
                onValueChange={(value) => email.set(value)}
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                accessibilityLabel="Email"
                onSubmit={() => secretInput.focus()}
              />
            </Field>
            <Field label="Password (current)">
              <Input
                ref={secretInput}
                value={secret()}
                onValueChange={(value) => secret.set(value)}
                masked
                autoComplete="current-password"
                returnKeyType="next"
                accessibilityLabel="Password (current)"
                onSubmit={() => codeInput.focus()}
              />
            </Field>
            {/* The last field submits, so Return is `done` and the chain ends where the form does. */}
            <Field label="One-time code">
              <Input
                ref={codeInput}
                value={code()}
                onValueChange={(value) => code.set(value)}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                maxLength={6}
                returnKeyType="done"
                accessibilityLabel="One-time code"
                onSubmit={verify}
              />
            </Field>
            {/* A command, not prose: Latin letters on the keyboard, nothing corrected or underlined. */}
            <Field label="Command">
              <Input
                placeholder="git status"
                keyboardType="ascii-capable"
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                accessibilityLabel="Command"
              />
            </Field>
            <Button variant="default" disabled={secret().length === 0} onPress={verify}>
              Verify
            </Button>
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Soft">
          <View style={{ gap: 10, flex: 1 }}>
            <Input variant="soft" placeholder="Search" accessibilityLabel="Search" />
            <Input
              variant="soft"
              value="Release notes"
              onValueChange={(value) => notes.set(value)}
              accessibilityLabel="Soft title"
            />
            <Input variant="default" value="For comparison" accessibilityLabel="For comparison" />
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Ghost">
          <View style={{ gap: 10, flex: 1 }}>
            <Input variant="ghost" placeholder="Search" accessibilityLabel="Search" />
            <Input
              variant="ghost"
              value="Untitled note"
              onValueChange={(value) => notes.set(value)}
              accessibilityLabel="Title"
              style={{ fontSize: 17, fontWeight: "600" }}
            />
            <Input variant="default" value="For comparison" accessibilityLabel="For comparison" />
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Sizes" axis="block">
          <View style={{ gap: 10, flex: 1 }}>
            <Input size="sm" placeholder="Small" accessibilityLabel="Small input" />
            <Input size="md" placeholder="Medium" accessibilityLabel="Medium input" />
            <Input size="lg" placeholder="Large" accessibilityLabel="Large input" />
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="States">
          <View style={{ gap: 10, flex: 1 }}>
            <Input value="Read only" readOnly accessibilityLabel="Read only" />
            <Input value="Invalid" invalid accessibilityLabel="Invalid" />
            <Input value="Disabled" disabled accessibilityLabel="Disabled" />
          </View>
        </DemoSection>
      </DemoCard>

      <DemoCard>
        <DemoSection title="Multiline states">
          <View style={{ gap: 10, flex: 1 }}>
            <Input
              multiline
              value="Reviewed by the design team on 12 March."
              readOnly
              accessibilityLabel="Read only"
              style={{ height: 64 }}
            />
            <Input
              multiline
              value="This comment is archived."
              invalid
              accessibilityLabel="Invalid"
              style={{ height: 64 }}
            />
            <Input
              multiline
              value="The thread is locked; the note stays for the record."
              disabled
              accessibilityLabel="Disabled"
              style={{ height: 64 }}
            />
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
