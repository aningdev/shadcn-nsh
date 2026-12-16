// A Promise from a button's `onPress` shows `pending` until it settles: busy, no second press,
// and back to normal on rejection. An explicit `pending` prop wins over the internal state.
import { Plus } from "lucide";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Button, IconButton, RoundButton } from "../../../packages/ui";

let finishSave: (() => void) | undefined;
let finishForced: (() => void) | undefined;
let rejectFail: ((error: Error) => void) | undefined;
let finishSync: (() => void) | undefined;
let finishPlay: (() => void) | undefined;

function App() {
  const savePresses = signal(0);
  const saveBusy = signal(false);
  const saveDone = signal(false);
  const forcedPresses = signal(0);
  const failPresses = signal(0);
  const failState = signal("idle");
  const syncPresses = signal(0);
  const playPresses = signal(0);

  return (
    <View>
      <Button
        onPress={() => {
          savePresses.update((n) => n + 1);
          saveBusy.set(true);
          return new Promise<void>((resolve) => {
            finishSave = () => {
              saveBusy.set(false);
              saveDone.set(true);
              resolve();
            };
          });
        }}
      >
        Save
      </Button>
      <Text>{() => `save busy ${String(saveBusy())}`}</Text>
      <Text>{() => `save presses ${savePresses()}`}</Text>
      <Text>{() => `save done ${String(saveDone())}`}</Text>

      {/* `pending={false}` forces the pending look off even while `onPress` returns a Promise. */}
      <Button
        pending={false}
        onPress={() => {
          forcedPresses.update((n) => n + 1);
          return new Promise<void>((resolve) => {
            finishForced = resolve;
          });
        }}
      >
        Forced
      </Button>
      <Text>{() => `forced presses ${forcedPresses()}`}</Text>

      {/* A rejection ends the pending state as a resolution does. */}
      <Button
        onPress={() => {
          failPresses.update((n) => n + 1);
          failState.set("pending");
          return new Promise<void>((_, reject) => {
            rejectFail = reject;
          });
        }}
      >
        Fail
      </Button>
      <Text>{() => `fail ${failState()} ${failPresses()}`}</Text>

      <IconButton
        icon={Plus}
        accessibilityLabel="Sync"
        onPress={() => {
          syncPresses.update((n) => n + 1);
          return new Promise<void>((resolve) => {
            finishSync = resolve;
          });
        }}
      />
      <Text>{() => `sync presses ${syncPresses()}`}</Text>

      <RoundButton
        icon={Plus}
        accessibilityLabel="Play"
        onPress={() => {
          playPresses.update((n) => n + 1);
          return new Promise<void>((resolve) => {
            finishPlay = resolve;
          });
        }}
      />
      <Text>{() => `play presses ${playPresses()}`}</Text>

      <Button testID="pending-icon-rest" icon={Plus}>
        Resize
      </Button>
      <Button testID="pending-icon-pending" icon={Plus} pending>
        Resize
      </Button>
      <IconButton testID="pending-iconbutton-rest" icon={Plus} accessibilityLabel="Resize icon" />
      <IconButton
        testID="pending-iconbutton-pending"
        icon={Plus}
        accessibilityLabel="Resize icon"
        pending
      />

      <BaseButton onPress={() => finishSave?.()}>
        <Text>Finish save</Text>
      </BaseButton>
      <BaseButton onPress={() => finishForced?.()}>
        <Text>Finish forced</Text>
      </BaseButton>
      <BaseButton
        onPress={() => {
          failState.set("rejected");
          rejectFail?.(new Error("no"));
        }}
      >
        <Text>Reject fail</Text>
      </BaseButton>
      <BaseButton onPress={() => finishSync?.()}>
        <Text>Finish sync</Text>
      </BaseButton>
      <BaseButton onPress={() => finishPlay?.()}>
        <Text>Finish play</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
