// A label has no official example of its own, so this page is the library's own: shadcn's pair of
// a checkbox and its label, a caption over a group of choices, and the pair with the choice off.
// `htmlFor` lets a press activate the control with that `id`.
import { signal, Text, View } from "nsh";

import { Checkbox } from "@/packages/ui/checkbox";
import { Label } from "@/packages/ui/label";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { ui } from "./stage";

function App() {
  const terms = signal(true);
  const comments = signal(true);
  const mentions = signal(false);
  return (
    <DemoPage title="Label">
      <Text style={{ color: ui().muted }}>
        {
          "The visible name of a control: press it to activate the control it names; give that control an accessibilityLabel for screen readers."
        }
      </Text>

      <DemoCard>
        <DemoSection title="Beside a choice">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Checkbox
              id="terms"
              accessibilityLabel="Accept terms and conditions"
              checked={terms()}
              onCheckedChange={(checked) => terms.set(checked === true)}
            />
            <Label htmlFor="terms">Accept terms and conditions</Label>
          </View>
        </DemoSection>

        <DemoSection title="Over a group" axis="block">
          <View style={{ gap: 10 }}>
            <Label>Notify me about</Label>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Checkbox
                id="comments"
                accessibilityLabel="Comments"
                checked={comments()}
                onCheckedChange={(checked) => comments.set(checked === true)}
              />
              <Label htmlFor="comments">Comments on my posts</Label>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Checkbox
                id="mentions"
                accessibilityLabel="Mentions"
                checked={mentions()}
                onCheckedChange={(checked) => mentions.set(checked === true)}
              />
              <Label htmlFor="mentions">Mentions of my name</Label>
            </View>
          </View>
        </DemoSection>

        <DemoSection title="With the control off" axis="block">
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Checkbox disabled accessibilityLabel="Weekly digest" />
            <Label disabled>Weekly digest</Label>
          </View>
          <Text style={{ fontSize: 12, color: ui().muted }}>
            A disabled label dims to half and leaves its control alone, as it does in shadcn where a
            disabled peer dims it: set `disabled` on both, since nsh has no sibling selector to read
            the control's state.
          </Text>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
