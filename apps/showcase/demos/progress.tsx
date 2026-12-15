import { colors, follow, motion, toneColor, type Tone } from "@shadcn-nsh/theme";
import { Icon } from "@shadcn-nsh/ui";
// Progress: the official gallery's Progress scene (`Controls` `show="Progress"`: transfers, several
// files, steps, and readings). The bar is this library's `Progress`. The step dots and the check
// that pops in are the library's `ProgressSteps`.
import { Check, FileText, Film, Image as ImageIcon, type IconNode } from "lucide";
import {
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  reduceMotion,
  signal,
  Text,
  View,
} from "nsh";

import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { Progress, ProgressStep, ProgressSteps, type ProgressSweep } from "@/packages/ui/progress";

import { DemoCard, DemoPage } from "../kit";
import { controlSize } from "../look";
import { pointer, SceneCard } from "./overlays-shared";

const FILES: { name: string; size: string; icon: IconNode; pace: number }[] = [
  { name: "Lisbon, 48 photos", size: "212 MB", icon: ImageIcon, pace: 9 },
  { name: "Interview.mov", size: "1.2 GB", icon: Film, pace: 4 },
  { name: "Contract.pdf", size: "2 MB", icon: FileText, pace: 25 },
];

const STEPS = ["Account", "Profile", "Team", "Review"];

/**
 * The app's sweep for an indeterminate bar: a third of the track crossing it and back every
 * 800 ms, eased in and out, looped natively; it rests in the middle with reduced motion. Spread
 * its `onLayout` on the bar and pass the rest to `sweep`.
 */
function createSweep(): ProgressSweep {
  const sweep = createAnimatedValue(0);
  const travel = createAnimatedValue(0);
  effect(() => {
    if (reduceMotion()) sweep.set(0.5);
    else
      void sweep.keyframes([0, 1], {
        duration: 800,
        easing: Easing.bezier(0.42, 0, 0.58, 1),
        iterations: "infinite",
        direction: "alternate",
      });
  });
  cleanup(() => void sweep.stop());
  return {
    onLayout: ({ bounds }) => travel.set((bounds.size.width * 2) / 3),
    sweep,
    travel,
  };
}

/** The tone a reading takes from where it sits in the range's regions. */
function readingTone(value: number, low = 0, high = 100, optimum = 50): Tone {
  if (optimum < low) {
    return value <= low ? "success" : value <= high ? "warning" : "destructive";
  }
  if (optimum > high) {
    return value >= high ? "success" : value >= low ? "warning" : "destructive";
  }
  return value < low || value > high ? "warning" : "success";
}

const READINGS: {
  name: string;
  height: number;
  low?: number;
  high?: number;
  optimum?: number;
  note: (value: number) => string;
}[] = [
  {
    name: "Battery",
    height: 4,
    low: 20,
    high: 90,
    optimum: 100,
    note: (value) => (value < 20 ? `${value}%, charge soon` : `${value}%`),
  },
  {
    name: "Storage",
    height: 6,
    low: 85,
    high: 100,
    optimum: 0,
    note: (value) => (value > 85 ? `${value}% used, almost full` : `${value}% used`),
  },
  { name: "Profile", height: 10, note: (value) => `${value}% complete` },
];

export function ProgressDemo() {
  const last = signal("—");

  return (
    <DemoPage title="Progress" note={() => `Last event: ${last()}`}>
      <Transfers report={(line) => last.set(line)} />
      <Uploads report={(line) => last.set(line)} />
      <Steps report={(line) => last.set(line)} />
      <Readings report={(line) => last.set(line)} />
    </DemoPage>
  );
}

function Transfers(props: { report: (line: string) => void }) {
  const { report } = props;
  const sent = signal(0);
  const running = signal(false);
  const timer = signal<ReturnType<typeof setInterval> | undefined>(undefined);
  const stop = () => {
    const id = timer();
    if (id !== undefined) clearInterval(id);
    timer.set(undefined);
    running.set(false);
  };
  cleanup(stop);
  const sweep = createSweep();
  const start = () => {
    if (sent() >= 100) sent.set(0);
    running.set(true);
    report("Upload: started");
    timer.set(
      setInterval(() => {
        sent.set(Math.min(100, sent() + 10));
        if (sent() >= 100) {
          stop();
          report("Upload: done");
        }
      }, 300),
    );
  };

  return (
    <DemoCard title="Progress" subtitle="Transfers: the app owns the value">
      <View>
        <Transfer
          first
          label="Upload"
          detail={
            sent() >= 100 ? "24 photos sent" : running() ? "Sending 24 photos" : "24 photos to send"
          }
          value={sent()}
          sweep={sweep}
        />
        <Transfer
          label="Backup"
          detail="Preparing: its size is not known yet"
          value={0}
          indeterminate
          sweep={sweep}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignSelf: pointer ? "flex-start" : "stretch" }}>
        <Button
          size="sm"
          style={pointer ? undefined : { flex: 1 }}
          onPress={() => {
            if (running()) {
              stop();
              report("Upload: paused");
            } else start();
          }}
        >
          {running() ? "Pause" : sent() >= 100 ? "Send again" : "Send"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={sent() === 0}
          style={pointer ? undefined : { flex: 1 }}
          onPress={() => {
            stop();
            sent.set(0);
            report("Upload: reset");
          }}
        >
          Reset
        </Button>
      </View>
    </DemoCard>
  );
}

function Transfer(props: {
  label: string;
  detail: string;
  value: number;
  indeterminate?: boolean;
  first?: boolean;
  sweep?: ProgressSweep;
}) {
  return (
    <Progress
      value={props.value}
      indeterminate={props.indeterminate}
      sweep={props.indeterminate ? props.sweep : undefined}
      accessibilityLabel={props.label}
      style={{
        flexDirection: "column-reverse",
        alignItems: "stretch",
        gap: 8,
        paddingVertical: 8,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={{ fontSize: pointer ? 13 : 15, color: colors.foreground }}>
            {props.label}
          </Text>
          <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
            {props.detail}
          </Text>
        </View>
        <Text
          style={{
            fontSize: pointer ? 13 : 15,
            color: colors.mutedForeground,
            fontVariant: ["tabular-nums"],
          }}
        >
          {props.indeterminate ? "—" : `${props.value}%`}
        </Text>
      </View>
    </Progress>
  );
}

function Uploads(props: { report: (line: string) => void }) {
  const { report } = props;
  const sent = signal(FILES.map(() => 0));
  const running = signal(false);
  const timer = signal<ReturnType<typeof setInterval> | undefined>(undefined);
  const stop = () => {
    const id = timer();
    if (id !== undefined) clearInterval(id);
    timer.set(undefined);
    running.set(false);
  };
  cleanup(stop);
  const all = () => sent().every((value) => value >= 100);
  const start = () => {
    sent.set(FILES.map(() => 0));
    running.set(true);
    report("Uploads: started");
    timer.set(
      setInterval(() => {
        sent.set(sent().map((value, index) => Math.min(100, value + FILES[index]!.pace)));
        if (all()) {
          stop();
          report("Uploads: done");
        }
      }, 200),
    );
  };

  return (
    <SceneCard
      title="Several files"
      subtitle="Each at its own pace, checked when sent"
      right={
        <Badge tone={all() ? "success" : "neutral"}>
          {`${sent().filter((value) => value >= 100).length} of ${FILES.length}`}
        </Badge>
      }
    >
      <View>
        <Each of={FILES}>
          {(file, index) => (
            <FileRow
              name={file().name}
              size={file().size}
              icon={file().icon}
              value={sent()[index()] ?? 0}
              first={index() === 0}
            />
          )}
        </Each>
      </View>
      <View style={{ flexDirection: "row", alignSelf: pointer ? "flex-start" : "stretch" }}>
        <Button
          size="sm"
          disabled={running()}
          style={pointer ? undefined : { flex: 1 }}
          onPress={start}
        >
          {running() ? "Uploading…" : all() ? "Upload again" : "Upload all"}
        </Button>
      </View>
    </SceneCard>
  );
}

function FileRow(props: {
  name: string;
  size: string;
  icon: IconNode;
  value: number;
  first: boolean;
}) {
  const done = follow(() => (props.value >= 100 ? 1 : 0), motion.fast);
  return (
    <Progress
      value={props.value}
      height={4}
      tone={props.value >= 100 ? "success" : undefined}
      accessibilityLabel={props.name}
      style={{
        flexDirection: "column-reverse",
        alignItems: "stretch",
        gap: 8,
        paddingVertical: 8,
        borderTopWidth: props.first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Icon icon={props.icon} size={pointer ? 16 : 20} tint={colors.mutedForeground} />
        <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
          <Text style={{ numberOfLines: 1, fontSize: pointer ? 13 : 15, color: colors.foreground }}>
            {props.name}
          </Text>
          <Text style={{ fontSize: pointer ? 12 : 13, color: colors.mutedForeground }}>
            {props.size}
          </Text>
        </View>
        <View style={{ width: 40, height: 20, alignItems: "flex-end", justifyContent: "center" }}>
          <If
            when={props.value >= 100}
            else={
              <Text
                style={{
                  fontSize: pointer ? 12 : 13,
                  color: colors.mutedForeground,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {`${props.value}%`}
              </Text>
            }
          >
            <View style={{ opacity: done, transform: [{ scale: done }] }}>
              <Icon icon={Check} size={14} tint={toneColor("success")} />
            </View>
          </If>
        </View>
      </View>
    </Progress>
  );
}

function Steps(props: { report: (line: string) => void }) {
  const { report } = props;
  const step = signal(1);
  const value = () => (Math.min(step(), STEPS.length - 1) / (STEPS.length - 1)) * 100;

  return (
    <SceneCard
      title="Steps"
      subtitle="The bar fills to the step you are on"
      right={
        <Badge tone={step() >= STEPS.length ? "success" : "neutral"}>
          {step() >= STEPS.length ? "Done" : `Step ${step() + 1} of ${STEPS.length}`}
        </Badge>
      }
    >
      <View style={{ paddingHorizontal: controlSize.control / 2, marginTop: 8 }}>
        <Progress value={value()} height={4} accessibilityLabel="Setup">
          <ProgressSteps>
            <Each of={STEPS}>
              {(name, index) => (
                <ProgressStep
                  state={index() < step() ? "done" : index() === step() ? "current" : "upcoming"}
                >
                  {name()}
                </ProgressStep>
              )}
            </Each>
          </ProgressSteps>
        </Progress>
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignSelf: pointer ? "flex-start" : "stretch" }}>
        <Button
          variant="secondary"
          size="sm"
          disabled={step() === 0}
          accessibilityLabel="Previous step"
          style={pointer ? undefined : { flex: 1 }}
          onPress={() => {
            step.set(Math.min(step(), STEPS.length) - 1);
            report(`Setup: ${STEPS[step()]}`);
          }}
        >
          Previous step
        </Button>
        <Button
          size="sm"
          style={pointer ? undefined : { flex: 1 }}
          onPress={() => {
            step.set(step() >= STEPS.length ? 0 : step() + 1);
            report(step() >= STEPS.length ? "Setup: done" : `Setup: ${STEPS[step()]}`);
          }}
        >
          {step() < STEPS.length - 1
            ? "Next step"
            : step() === STEPS.length - 1
              ? "Finish"
              : "Start over"}
        </Button>
      </View>
    </SceneCard>
  );
}

function Readings(props: { report: (line: string) => void }) {
  const { report } = props;
  const values = signal([14, 92, 60]);
  return (
    <DemoCard
      title="Readings"
      subtitle="Thin, regular and thick; the tone follows where the reading stands"
    >
      <View style={{ gap: 14 }}>
        <Each of={READINGS}>
          {(reading, index) => {
            const value = () => values()[index()] ?? 0;
            const tone = () =>
              readingTone(value(), reading().low, reading().high, reading().optimum);
            return (
              <View style={{ flexDirection: "column", gap: 6, minWidth: 0 }}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
                  <Text
                    style={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: controlSize.label,
                      color: colors.foreground,
                      numberOfLines: 1,
                    }}
                  >
                    {reading().name}
                  </Text>
                  <Text
                    style={{
                      flexShrink: 0,
                      fontSize: controlSize.detail,
                      fontVariant: ["tabular-nums"],
                      textAlign: "end",
                      color: tone() === "success" ? colors.mutedForeground : toneColor(tone()),
                    }}
                  >
                    {reading().note(value())}
                  </Text>
                </View>
                <Progress
                  value={value()}
                  height={reading().height}
                  tone={tone()}
                  accessibilityLabel={reading().name}
                />
              </View>
            );
          }}
        </Each>
      </View>
      <View style={{ flexDirection: "row", alignSelf: pointer ? "flex-start" : "stretch" }}>
        <Button
          variant="secondary"
          size="sm"
          style={pointer ? undefined : { flex: 1 }}
          onPress={() => {
            values.set(values().map(() => Math.round(5 + Math.random() * 93)));
            report(`Readings: ${values().join(", ")}`);
          }}
        >
          Shuffle
        </Button>
      </View>
    </DemoCard>
  );
}
