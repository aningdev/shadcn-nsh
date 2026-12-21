// The badge has no official example, so this page is the library's own: a deploy list whose state
// is a badge, a row of tags, the seven tones beside them in the inspector, and where a badge's
// outline and tone can be watched change.
import { type Tone } from "@shadcn-nsh/theme";
import { signal, Text, View } from "nsh";

import { Badge } from "@/packages/ui/badge";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection, RowLabel } from "./kit";
import { sectionSurface } from "./look";
import { Chips, Log, Panel, plainRow, Segmented, Split, ui } from "./stage";

const TONES: Tone[] = ["neutral", "primary", "info", "warning", "success", "destructive"];

const DEPLOYS: { name: string; detail: string; label: string; tone: Tone }[] = [
  { name: "web · production", detail: "Deployed 4 minutes ago", label: "Active", tone: "success" },
  { name: "api · production", detail: "Deploys are paused", label: "Paused", tone: "neutral" },
  { name: "worker · staging", detail: "Third in the queue", label: "Queued", tone: "info" },
  { name: "cron · nightly", detail: "One run is slow", label: "Warning", tone: "warning" },
  { name: "migrate", detail: "Stopped at step 3 of 7", label: "Failed", tone: "destructive" },
];

function App() {
  const tone = signal<Tone>("primary");
  const outline = signal<"filled" | "outline">("filled");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 5));
  return (
    <DemoPage title="Badge">
      <Text style={{ color: ui().muted }}>
        {"A state or a tag in a capsule, quiet enough to sit in a row of its own."}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="tone">
              {/* Seven tones do not fit one segmented track: `Chips` wraps them. */}
              <Chips
                options={TONES}
                value={tone()}
                onChange={(value) => (tone.set(value), log(`tone → ${value}`))}
              />
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Badge tone={tone()} variant={outline() === "outline" ? "outline" : "default"}>
                  {tone()}
                </Badge>
                <Badge tone={tone()} variant={outline() === "outline" ? "outline" : "default"}>
                  12
                </Badge>
              </View>
            </Panel>
            <Panel title="outline">
              <Segmented
                options={["filled", "outline"] as const}
                value={outline()}
                onChange={(value) => (outline.set(value), log(`outline ${value}`))}
              />
            </Panel>
            <Log title="events" lines={events()} minHeight={92} />
          </>
        }
      >
        <View style={sectionSurface({ padded: true })}>
          {DEPLOYS.map((deploy, i) => (
            <View style={plainRow({ first: i === 0 })}>
              <RowLabel label={deploy.name} detail={deploy.detail} />
              <Badge tone={deploy.tone}>{deploy.label}</Badge>
            </View>
          ))}
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Size">
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Badge size="sm" tone="info">
              Running
            </Badge>
            <Badge size="md" tone="info">
              Running
            </Badge>
            <Badge size="lg" tone="info">
              Running
            </Badge>
          </View>
        </DemoSection>
        <DemoSection title="Tone">
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TONES.map((value) => (
              <Badge tone={value}>{value}</Badge>
            ))}
          </View>
        </DemoSection>
        <DemoSection title="Outline">
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {TONES.map((value) => (
              <Badge tone={value} variant="outline">
                {value}
              </Badge>
            ))}
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
