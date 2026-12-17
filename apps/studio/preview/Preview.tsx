import { colors } from "@shadcn-nsh/theme";
import { Text, View, type JSX } from "nsh";

import { InfoTip } from "../panel/common";
// The preview: every board on one page under the live theme, so a change shows everywhere at once.
import { AffectedStrip } from "./Affected";
import { FeedbackBoard } from "./Feedback";
import { FormsBoard } from "./Forms";
import { MaterialsBoard } from "./Materials";
import { OverviewBoard } from "./Overview";
import { SurfacesBoard } from "./Surfaces";

function Section(props: { title: string; hint: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 12, width: "100%" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Text
          role="header"
          accessibilityLevel={1}
          style={{ fontSize: 13, fontWeight: "600", color: colors.mutedForeground }}
        >
          {props.title}
        </Text>
        <InfoTip label={props.title} text={props.hint} />
      </View>
      {props.children}
    </View>
  );
}

export function Preview() {
  return (
    <View style={{ gap: 32, width: "100%" }}>
      <AffectedStrip />
      <Section
        title="Forms"
        hint="Inputs, selects, checkboxes, radios, switches and sliders in the live theme."
      >
        <FormsBoard />
      </Section>
      <Section
        title="Overview"
        hint="Buttons, badges, avatars and tables rendered in the live theme."
      >
        <OverviewBoard />
      </Section>
      <Section title="Feedback" hint="Alerts and progress indicators using the semantic tones.">
        <FeedbackBoard />
      </Section>
      <Section
        title="Surfaces"
        hint="Cards, tabs and panels showing surface fill, edge and text ink."
      >
        <SurfacesBoard />
      </Section>
      <Section
        title="Materials"
        hint="Material roles and presets drawn over body text and color blocks in light and dark."
      >
        <MaterialsBoard />
      </Section>
    </View>
  );
}
