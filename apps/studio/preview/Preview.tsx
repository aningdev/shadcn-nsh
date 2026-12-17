import { colors } from "@shadcn-nsh/theme";
import { Text, View, type JSX } from "nsh";

// The preview: every board on one page under the live theme, so a change shows everywhere at once.
import { FeedbackBoard } from "./Feedback";
import { FormsBoard } from "./Forms";
import { OverviewBoard } from "./Overview";
import { SurfacesBoard } from "./Surfaces";

function Section(props: { title: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 12, width: "100%" }}>
      <Text
        role="header"
        accessibilityLevel={1}
        style={{ fontSize: 13, fontWeight: "600", color: colors.mutedForeground }}
      >
        {props.title}
      </Text>
      {props.children}
    </View>
  );
}

export function Preview() {
  return (
    <View style={{ gap: 32, width: "100%" }}>
      <Section title="Overview">
        <OverviewBoard />
      </Section>
      <Section title="Forms">
        <FormsBoard />
      </Section>
      <Section title="Surfaces">
        <SurfacesBoard />
      </Section>
      <Section title="Feedback">
        <FeedbackBoard />
      </Section>
    </View>
  );
}
