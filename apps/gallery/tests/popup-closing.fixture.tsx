// Popups open for as long as there is a user, whose card is their only child or one of two: closing
// one clears what the card is made from.
import { cleanup, mount, signal, Text, View } from "nsh";

import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menu,
  MenuContent,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "../../../packages/ui";

type User = { name: string };

const kind = signal("none");
const user = signal<User | null>(null);
const made = signal(0);
const gone = signal(0);

function Card(props: { name: string }) {
  made.set(made() + 1);
  cleanup(() => gone.set(gone() + 1));
  return <Text>{`user ${props.name}`}</Text>;
}

/** Reads the user as it is made, so it throws without one. */
const card = (shown: User) => {
  const { name } = shown;
  return <Card name={name} />;
};

const open = () => user() !== null;
/** The popup's own way to close: the app clears the user as it hears of it. */
const change = (next: boolean) => {
  if (!next) user.set(null);
};

const popups: Record<string, () => ReturnType<typeof View>> = {
  popover: () => (
    <Popover open={open()} onOpenChange={change}>
      <PopoverTrigger>Trigger</PopoverTrigger>
      <PopoverContent closeOnPressOutside={false}>{card(user()!)}</PopoverContent>
    </Popover>
  ),
  "hover-card": () => (
    <HoverCard open={open()}>
      <HoverCardTrigger>Trigger</HoverCardTrigger>
      <HoverCardContent>{card(user()!)}</HoverCardContent>
    </HoverCard>
  ),
  menu: () => (
    <Menu open={open()} onOpenChange={change}>
      <MenuTrigger>Trigger</MenuTrigger>
      <MenuContent closeOnPressOutside={false}>{card(user()!)}</MenuContent>
    </Menu>
  ),
  "context-menu": () => (
    <ContextMenu open={open()} onOpenChange={change}>
      <ContextMenuTrigger>
        <Text>Trigger</Text>
      </ContextMenuTrigger>
      <ContextMenuContent closeOnPressOutside={false}>{card(user()!)}</ContextMenuContent>
    </ContextMenu>
  ),
  sheet: () => (
    <Sheet open={open()} onOpenChange={change}>
      <SheetContent accessibilityLabel="User">{card(user()!)}</SheetContent>
    </Sheet>
  ),
  "two in a sheet": () => (
    <Sheet open={open()} onOpenChange={change}>
      <SheetContent accessibilityLabel="User">
        <Text>Profile</Text>
        {card(user()!)}
      </SheetContent>
    </Sheet>
  ),
  "two in a dialog": () => (
    <Dialog open={open()} onOpenChange={change}>
      <DialogContent accessibilityLabel="User">
        <Text>Profile</Text>
        {card(user()!)}
      </DialogContent>
    </Dialog>
  ),
  "parts in a sheet": () => (
    <Sheet open={open()} onOpenChange={change}>
      <SheetContent accessibilityLabel="User">
        {user() === null ? null : (
          <>
            <SheetHeader>
              <SheetTitle>Head</SheetTitle>
            </SheetHeader>
            {card(user()!)}
            <SheetFooter>
              <Text>Foot</Text>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  ),
  "parts in a dialog": () => (
    <Dialog open={open()} onOpenChange={change}>
      <DialogContent accessibilityLabel="User">
        {user() === null ? null : (
          <>
            <DialogHeader>
              <DialogTitle>Head</DialogTitle>
            </DialogHeader>
            {card(user()!)}
            <DialogFooter>
              <Text>Foot</Text>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  ),
  dialog: () => (
    <Dialog open={open()} onOpenChange={change}>
      <DialogContent accessibilityLabel="User">{card(user()!)}</DialogContent>
    </Dialog>
  ),
};

/** What a test does to the user: from a timer, since a modal popup covers the buttons. */
const steps: Record<string, () => void> = {
  "Ann, Bob, none": () => {
    user.set({ name: "Ann" });
    setTimeout(() => user.set({ name: "Bob" }), 1000);
    setTimeout(() => user.set(null), 2000);
  },
  "Ann, none, Cid": () => {
    user.set({ name: "Ann" });
    setTimeout(() => user.set(null), 1000);
    setTimeout(() => user.set({ name: "Cid" }), 1020);
  },
  Ann: () => user.set({ name: "Ann" }),
};

function App() {
  return (
    <View style={{ gap: 8, padding: 12, alignItems: "flex-start" }}>
      <Text>{`made ${made()} gone ${gone()}`}</Text>
      <Each of={Object.keys(popups)}>
        {(name) => <Button onPress={() => kind.set(name())}>{name()}</Button>}
      </Each>
      <Each of={Object.keys(steps)}>
        {(name) => <Button onPress={() => steps[name()]!()}>{name()}</Button>}
      </Each>
      {kind() === "none" ? null : popups[kind()]!()}
    </View>
  );
}

mount(App);
