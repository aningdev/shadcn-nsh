// Rating: five stars, one score. The inspector holds the value and the log of every change; a
// filled star is the score, a press takes a new one, and a read-only rating shows one it does not
// take.
import { signal, Text, View } from "nsh";

import { Rating } from "@/packages/ui/rating";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

function App() {
  const score = signal<number | null>(null);
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 3));

  return (
    <DemoPage title="Rating">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a star, or Tab to the rating and move with the arrow keys"
          : "Tap a star: the stars fill up to the score"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{score() ?? "none"}</Text>
            </Panel>
            <Log title="onValueChange" lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14, maxWidth: 420 }}>
          {/* The rating owns the score: it reports a press and the app tells it what to hold. */}
          <Rating
            accessibilityLabel="Your rating"
            value={score()}
            onValueChange={(next, details) => {
              score.set(next);
              log(`${next} → ${details.reason}`);
            }}
          />
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Size" axis="block">
          <Rating accessibilityLabel="Package" defaultValue={4} size="md" />
          <Rating accessibilityLabel="Package, small" defaultValue={4} size="sm" />
          <Rating accessibilityLabel="Package, large" defaultValue={4} size="lg" />
        </DemoSection>

        <DemoSection title="Tone" axis="block">
          {/* The filled stars' ink: the page's by default, the accent, or a status ink. */}
          <Rating accessibilityLabel="Neutral" defaultValue={3} tone="neutral" />
          <Rating accessibilityLabel="Primary" defaultValue={3} tone="primary" />
          <Rating accessibilityLabel="Warning" defaultValue={4} tone="warning" />
          <Rating accessibilityLabel="Success" defaultValue={4} tone="success" />
          <Rating accessibilityLabel="Info" defaultValue={3} tone="info" />
          <Rating accessibilityLabel="Destructive" defaultValue={1} tone="destructive" />
        </DemoSection>

        <DemoSection title="Shown, not taken" axis="block">
          {/* A score the app shows, as an average: a reader hears it, and no star takes a press. */}
          <Rating accessibilityLabel="Average" value={4} readOnly />
        </DemoSection>

        <DemoSection title="A press the app refuses" axis="block">
          <Rating
            accessibilityLabel="Kept"
            defaultValue={2}
            onValueChange={(next, details) => {
              if (next === 1) details.cancel();
              log(`kept → ${next}`);
            }}
          />
        </DemoSection>

        <DemoSection title="Three stars" axis="block">
          <Rating accessibilityLabel="Difficulty" defaultValue={2} max={3} />
        </DemoSection>

        <DemoSection title="Disabled" axis="block">
          <Rating accessibilityLabel="Locked" defaultValue={3} disabled />
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
