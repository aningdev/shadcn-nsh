import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  toast,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../packages/ui";

function App() {
  const events = signal<string[]>([]);
  const push = (line: string) => events.set([...events(), line]);
  return (
    <View style={{ flex: 1, padding: 12, gap: 10 }}>
      <Text testID="events">{() => `events:${events().join(",")}`}</Text>
      <Input testID="outside-field" placeholder="Outside field" />
      <Tooltip>
        <TooltipTrigger testID="outside-tip">Hover outside</TooltipTrigger>
        <TooltipContent>Outside tip</TooltipContent>
      </Tooltip>
      <Toaster />

      <Dialog>
        <DialogTrigger testID="open-dialog">Open layers</DialogTrigger>
        <DialogContent testID="dialog-layer">
          <DialogHeader>
            <DialogTitle>Layers</DialogTitle>
          </DialogHeader>
          <Input
            testID="dialog-field"
            placeholder="Type here"
            onValueChange={(value) => {
              if (value === "a") {
                toast("Toast over dialog", {
                  testID: "dialog-toast",
                  duration: Infinity,
                  action: { label: "Undo", onPress: () => push("undone") },
                });
              }
            }}
          />
          <Button testID="dialog-action" onPress={() => push("dialog")}>
            Dialog action
          </Button>
          <Menu>
            <MenuTrigger testID="menu-trigger">Open menu</MenuTrigger>
            <MenuContent>
              <MenuItem onSelect={() => push("menu")}>
                <Text>Menu item</Text>
              </MenuItem>
              <MenuItem onSelect={() => push("other")}>
                <Text>Other item</Text>
              </MenuItem>
            </MenuContent>
          </Menu>
          <Popover>
            <PopoverTrigger testID="popover-trigger">Open popover</PopoverTrigger>
            <PopoverContent testID="popover-content">
              <Button testID="popover-action" onPress={() => push("popover")}>
                Popover action
              </Button>
              <Tooltip>
                <TooltipTrigger>Hover in popover</TooltipTrigger>
                <TooltipContent>Popover tip</TooltipContent>
              </Tooltip>
            </PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
