import { mount, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../packages/ui/dialog";

/** A body longer than any window shows: the shell's scroll and its height cap are what make it fit. */
const LINES = Array.from({ length: 60 }, (_, i) => `Line ${i + 1}`);

function App() {
  const changes = signal(0);
  const last = signal("");
  const triggered = signal(0);
  const off = signal(false);
  const pinned = signal(true);
  return (
    <View>
      <Text>changes {() => changes()}</Text>
      <Text>{`last=${last()}`}</Text>
      <Text>triggered {() => triggered()}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Dialog
        onOpenChange={(open, details) => {
          changes.set(changes() + 1);
          last.set(`${open} ${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <DialogTrigger onPress={() => triggered.set(triggered() + 1)}>Open A</DialogTrigger>
        <DialogContent animation="none">
          <Text>Body A</Text>
          <DialogClose>Close A</DialogClose>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>
          <Text>Open B</Text>
        </DialogTrigger>
        <DialogContent animation="none">
          <Text>Body B</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger disabled={off()}>Open C</DialogTrigger>
        <DialogContent animation="none">
          <Text>Body C</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Long</DialogTrigger>
        <DialogContent animation="none" testID="long-card">
          <DialogTitle>Release notes</DialogTitle>
          <DialogDescription>
            A body taller than the window scrolls under the card's cap.
          </DialogDescription>
          <View style={{ gap: 8 }}>
            <Each of={LINES}>{(line) => <Text>{line()}</Text>}</Each>
          </View>
          <DialogFooter>
            <DialogClose>Pin</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Header</DialogTrigger>
        <DialogContent animation="none" testID="header-card">
          <DialogHeader action={<DialogClose>Dismiss</DialogClose>}>
            <DialogTitle>Filters</DialogTitle>
            <DialogDescription>Sort and price.</DialogDescription>
          </DialogHeader>
          <View style={{ gap: 8 }}>
            <Each of={LINES}>{(line) => <Text>{line()}</Text>}</Each>
          </View>
          <DialogFooter>
            <DialogClose>Done</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Card</DialogTrigger>
        <DialogContent animation="none" testID="card-popup">
          <Text>Card body</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Footer</DialogTrigger>
        <DialogContent animation="none" testID="footer-popup">
          <Text>Footer body</Text>
          <BaseButton onPress={() => pinned.set(!pinned())}>
            <Text>Toggle the footer</Text>
          </BaseButton>
          <If when={pinned()}>
            <DialogFooter>
              <Text>Attach a file</Text>
            </DialogFooter>
          </If>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Alert</DialogTrigger>
        <DialogContent role="alertdialog" animation="none" accessibilityLabel="Delete the note?">
          <DialogHeader>
            <DialogTitle>Delete the note?</DialogTitle>
          </DialogHeader>
          <Text>Alert body</Text>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Presented</DialogTrigger>
        <DialogContent animation="none" systemPresentation="fullScreen" testID="presented-popup">
          <Text>Presented body</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Fixed</DialogTrigger>
        <DialogContent
          animation="none"
          scroll={false}
          boxStyle={{ height: 320 }}
          testID="fixed-card"
        >
          <Scroll testID="fixed-scroll" style={{ flexGrow: 1, flexShrink: 1, minHeight: 0 }}>
            <View style={{ gap: 8 }}>
              <Each of={LINES}>{(line) => <Text>{line()}</Text>}</Each>
            </View>
          </Scroll>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open Tall</DialogTrigger>
        <DialogContent
          animation="none"
          scroll={false}
          boxStyle={{ height: 900 }}
          testID="tall-card"
        >
          <View testID="tall-fill" style={{ flexGrow: 1, flexShrink: 1, minHeight: 0 }}>
            <Text>Tall body</Text>
          </View>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
