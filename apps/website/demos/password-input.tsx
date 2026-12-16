// The library's own page: a password field at sign-in, one for a password being chosen (its text
// cleared beside the eye), and one whose shown state the app keeps itself; a card shows the field
// rejected and the field not ready. The inspector logs every change and what the field reads.
import { mount, signal, Text, View } from "nsh";

import { InputClear } from "@/packages/ui/input-group";
import { PasswordInput, PasswordInputToggle } from "@/packages/ui/password-input";
import { Switch } from "@/packages/ui/switch";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { Log, Split, ui } from "./stage";

function App() {
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 6));
  // What the sign-in's field reads, and the choosing field's shown state, kept by the app.
  const typed = signal("");
  const shown = signal(false);

  return (
    <DemoPage title="PasswordInput">
      <Text style={{ color: ui().muted }}>
        {
          "A field that hides what is typed in it, and the eye beside it that shows the text: at sign-in, and while a password is being chosen."
        }
      </Text>

      <Split gap={14} inspector={<Log title="Events" lines={events()} minHeight={104} />}>
        <DemoCard>
          <DemoSection title="Sign in" axis="block">
            <View style={{ gap: 8 }}>
              <Text style={{ color: ui().muted, fontSize: 12 }}>Password</Text>
              <PasswordInput
                onValueChange={(text) => typed.set(text)}
                onVisibleChange={(visible, details) =>
                  log(`${visible ? "shown" : "hidden"}: ${details.reason}`)
                }
              />
              <Text style={{ color: ui().muted, fontSize: 12 }}>
                {typed() ? `The field reads “${typed()}”` : "The field reads nothing"}
              </Text>
            </View>
          </DemoSection>

          {/* A password being chosen is one the platform must not fill in, and one the reader may
              want to clear and retype without selecting it all. */}
          <DemoSection title="Choosing a password" axis="block">
            <View style={{ gap: 8 }}>
              <Text style={{ color: ui().muted, fontSize: 12 }}>New password</Text>
              <PasswordInput autoComplete="new-password" defaultValue="Tr0ub4dor">
                <InputClear />
                <PasswordInputToggle accessibilityLabel="Show the new password" />
              </PasswordInput>
            </View>
          </DemoSection>

          {/* Shown by the app: the switch outside the field decides, and the eye reports to it. */}
          <DemoSection title="Shown by the app" axis="block">
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
                <Switch checked={shown()} onCheckedChange={(on) => shown.set(on)} />
                <Text style={{ color: ui().muted, fontSize: 12 }}>Show the password</Text>
              </View>
              <PasswordInput
                visible={shown()}
                onVisibleChange={(visible, details) => {
                  log(`${visible ? "shown" : "hidden"}: ${details.reason}`);
                  shown.set(visible);
                }}
              />
            </View>
          </DemoSection>

          <DemoSection title="Sizes" axis="block">
            <View style={{ gap: 8 }}>
              <PasswordInput size="sm" placeholder="Small" accessibilityLabel="Small password" />
              <PasswordInput
                size="default"
                placeholder="Default"
                accessibilityLabel="Default password"
              />
              <PasswordInput size="lg" placeholder="Large" accessibilityLabel="Large password" />
            </View>
          </DemoSection>

          <DemoSection title="Rejected, and not ready" axis="block">
            <View style={{ gap: 8 }}>
              <PasswordInput defaultValue="hunter2" invalid />
              <PasswordInput disabled defaultValue="hunter2" />
            </View>
          </DemoSection>
        </DemoCard>
      </Split>
    </DemoPage>
  );
}

mount(App);
