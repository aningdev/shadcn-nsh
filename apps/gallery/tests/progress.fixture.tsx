import {
  cleanup,
  effect,
  mount,
  platform,
  reduceMotion,
  type Signal,
  signal,
  Text,
  untracked,
  View,
} from "nsh";
import { AvatarGroup, Button as BaseButton } from "nsh/base";

import {
  Avatar,
  Progress,
  ProgressLabel,
  ProgressStep,
  ProgressSteps,
  progressSweep,
  ProgressValue,
  Slider,
  SliderValue,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "../../../packages/ui";

function Probe(props: { mounts: Signal<number>; unmounts: Signal<number> }) {
  effect(() => untracked(() => props.mounts.update((count) => count + 1)));
  cleanup(() => props.unmounts.update((count) => count + 1));
  return null;
}

function App() {
  const sent = signal(10);
  const busy = signal(false);
  const level = signal(10);
  const locked = signal(false);
  const who = signal("Ada Lovelace");
  const step = signal(0);
  const labelKind = signal<"element" | "string">("element");
  const stepKind = signal<"element" | "string">("element");
  const ownLayouts = signal(0);
  const sweepLayouts = signal(0);
  const mounts = signal(0);
  const unmounts = signal(0);
  const shared = signal(true);
  const baseSweep = progressSweep();
  const watchedSweep = {
    sweep: baseSweep.sweep,
    travel: baseSweep.travel,
    onLayout: (event: Parameters<typeof baseSweep.onLayout>[0]) => {
      sweepLayouts.set(sweepLayouts() + 1);
      baseSweep.onLayout(event);
    },
  };
  const stateOf = (i: number) => (i < step() ? "done" : i === step() ? "current" : "upcoming");
  const pointer = platform.desktop;
  const thumb = pointer ? 14 : 20;
  const railH = pointer ? 6 : 8;
  const band = pointer ? 20 : 44;
  const run = pointer ? 128 : 144;
  return (
    <View>
      <Progress
        testID="bar"
        style={{ width: 200 }}
        value={sent()}
        indeterminate={busy()}
        accessibilityLabel="Upload"
      />
      <Progress testID="labeled" style={{ width: 200 }} value={sent()} indeterminate={busy()}>
        <ProgressLabel>Photos sent</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress testID="formatted" style={{ width: 200 }} value={sent()}>
        <ProgressLabel>Uploaded</ProgressLabel>
        <ProgressValue format={(value) => `${Math.round(value)} of 100`} />
      </Progress>
      <Text>{`sent=${sent()}`}</Text>
      <Progress style={{ width: 200 }} value={step() * 50} height={4} accessibilityLabel="Setup">
        <ProgressSteps>
          <ProgressStep state={stateOf(0)}>One</ProgressStep>
          <ProgressStep state={stateOf(1)}>Two</ProgressStep>
          <ProgressStep state={stateOf(2)}>Three</ProgressStep>
        </ProgressSteps>
      </Progress>
      <BaseButton onPress={() => step.set(step() + 1)}>
        <Text>Next</Text>
      </BaseButton>
      <BaseButton onPress={() => sent.set(35)}>
        <Text>Add</Text>
      </BaseButton>

      <Progress testID="reactive" style={{ width: 200 }} value={50} accessibilityLabel="Reactive">
        <ProgressLabel>
          {labelKind() === "element" ? <Text>Element label</Text> : "String label"}
        </ProgressLabel>
      </Progress>
      <BaseButton
        testID="swap-label"
        onPress={() => labelKind.set(labelKind() === "element" ? "string" : "element")}
      >
        <Text>Swap Label</Text>
      </BaseButton>
      <Progress style={{ width: 200 }} value={50} height={4} accessibilityLabel="Reactive steps">
        <ProgressSteps>
          <ProgressStep state="current">
            {stepKind() === "element" ? <Text>Step element</Text> : "Step string"}
          </ProgressStep>
        </ProgressSteps>
      </Progress>
      <BaseButton
        testID="swap-step"
        onPress={() => stepKind.set(stepKind() === "element" ? "string" : "element")}
      >
        <Text>Swap Step</Text>
      </BaseButton>

      <Slider
        testID="level"
        style={{ width: 200 }}
        value={level()}
        onValueChange={(e) => level.set(typeof e === "number" ? e : e[0])}
        accessibilityLabel="Level"
      />
      <Slider
        testID="shown"
        style={{ width: 200 }}
        value={level()}
        onValueChange={(e) => level.set(typeof e === "number" ? e : e[0])}
        accessibilityLabel="Shown level"
      >
        {() => <SliderValue />}
      </Slider>
      <BaseButton onPress={() => level.set(35)}>
        <Text>Bump</Text>
      </BaseButton>
      <Text>{`level=${level()}`}</Text>
      <Slider testID="locked" value={20} disabled={locked()} accessibilityLabel="Locked" />
      <BaseButton onPress={() => locked.set(true)}>
        <Text>Lock</Text>
      </BaseButton>

      <Avatar name={who()} />
      <Text>{`who=${who()}`}</Text>
      <BaseButton onPress={() => who.set("Grace Hopper")}>
        <Text>Rename</Text>
      </BaseButton>
      <AvatarGroup limit={2} total={6} accessibilityLabel="6 people" overflow={<Text>+4</Text>}>
        <Avatar name="A" />
        <Avatar name="B" />
        <Avatar name="C" />
      </AvatarGroup>

      <Table accessibilityLabel="Invoices">
        <TableBody>
          <TableRow>
            <TableCell>INV1</TableCell>
            <TableCell>Paid</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Text>{`desktop=${platform.desktop}`}</Text>
      <Text>{`motion=${reduceMotion()}`}</Text>
      <Text>{`thumb=${thumb}|${railH}|${band}|${run}`}</Text>
      <Text>{`avatar=${pointer ? "32|11" : "40|14"}`}</Text>

      <Progress testID="solo" style={{ width: 200 }} indeterminate accessibilityLabel="Solo" />
      <Progress
        testID="stable"
        style={{ width: 200 }}
        value={sent()}
        indeterminate={busy()}
        accessibilityLabel="Stable"
      >
        <ProgressLabel>
          <Probe mounts={mounts} unmounts={unmounts} />
        </ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress
        testID="shared"
        style={{ width: 200 }}
        value={sent()}
        indeterminate
        sweep={shared() ? watchedSweep : undefined}
        onLayout={() => ownLayouts.set(ownLayouts() + 1)}
        accessibilityLabel="Shared"
      />
      <Text>{`layouts=${ownLayouts()}|${sweepLayouts()}`}</Text>
      <Text>{`probe=${mounts()}/${unmounts()}`}</Text>
      <BaseButton onPress={() => busy.set(true)}>
        <Text>Busy</Text>
      </BaseButton>
      <BaseButton onPress={() => busy.set(false)}>
        <Text>Settle</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
