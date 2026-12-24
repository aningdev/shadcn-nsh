// macOS material acceptance scene: every overlay over a saturated backdrop, in light and dark.
// With `--target macos` `app.screenshot` saves both in-window surfaces and popup windows (Menu,
// Popover, HoverCard, Select, Tooltip) under `.pi-shots/`; headless runs draw no picture.
import { control, rounded, selectTheme } from "@shadcn-nsh/theme";
import { mount, Overlay, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import {
  Button,
  Command,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  Toast,
  ToastDescription,
  ToastTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../packages/ui";
import { SurfaceFrame, surfaceFrameProps } from "./surface-frame";

selectTheme(apple);

type Layer =
  | "menu"
  | "popover"
  | "hover"
  | "select"
  | "tooltip"
  | "toast"
  | "dialog"
  | "sheet"
  | "command"
  | "overlay";

const LAYERS: readonly Layer[] = [
  "menu",
  "popover",
  "hover",
  "select",
  "tooltip",
  "toast",
  "dialog",
  "sheet",
  "command",
  "overlay",
];

const ITEMS = [
  { id: "menu-command-1", label: "command material", group: "Commands" },
  { id: "menu-command-2", label: "Another command", group: "Commands" },
];

function App() {
  const active = signal<Layer | null>(null);
  const toggle = (layer: Layer) => active.set(active() === layer ? null : layer);
  const change = (layer: Layer) => (open: boolean) =>
    active.set(open ? layer : active() === layer ? null : active());

  const overlayStyle = {
    ...rounded(control("popup").corner),
    width: 280,
    padding: 14,
  };

  return (
    <View style={{ flexGrow: 1, backgroundColor: "#f97316" }}>
      {/* Saturated colour behind every panel so translucency reads in the screenshot. */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 560,
          height: 640,
          backgroundColor: "#2563eb",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 210,
          left: 260,
          width: 430,
          height: 330,
          backgroundColor: "#16a34a",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 400,
          left: 0,
          width: 360,
          height: 240,
          backgroundColor: "#a21caf",
        }}
      />
      <View style={{ flexGrow: 1, padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          <Each of={LAYERS}>
            {(layer) => (
              <Button
                size="sm"
                variant={active() === layer() ? "default" : "outline"}
                onPress={() => toggle(layer())}
              >
                {`view ${layer()}`}
              </Button>
            )}
          </Each>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <Menu open={active() === "menu"} onOpenChange={(open) => change("menu")(open)}>
            <MenuTrigger>menu anchor</MenuTrigger>
            <MenuContent>
              <MenuItem>
                <Text>menu material</Text>
              </MenuItem>
              <MenuItem>
                <Text>menu item two</Text>
              </MenuItem>
            </MenuContent>
          </Menu>

          <Popover open={active() === "popover"} onOpenChange={(open) => change("popover")(open)}>
            <PopoverTrigger>popover anchor</PopoverTrigger>
            <PopoverContent>
              <Text>popover material</Text>
            </PopoverContent>
          </Popover>

          <HoverCard
            open={active() === "hover"}
            openDelay={0}
            closeDelay={0}
            onOpenChange={(open) => change("hover")(open)}
          >
            <HoverCardTrigger>hover anchor</HoverCardTrigger>
            <HoverCardContent>
              <Text>hover material</Text>
            </HoverCardContent>
          </HoverCard>

          <Select
            value="material"
            open={active() === "select"}
            onOpenChange={(open) => change("select")(open)}
          >
            <SelectTrigger>select anchor</SelectTrigger>
            <SelectContent listAccessibilityLabel="Material options">
              <SelectItem value="material">select material</SelectItem>
              <SelectItem value="other">select other</SelectItem>
            </SelectContent>
          </Select>

          <Tooltip
            open={active() === "tooltip"}
            delay={0}
            onOpenChange={(open) => change("tooltip")(open)}
          >
            <TooltipTrigger>tooltip anchor</TooltipTrigger>
            <TooltipContent>tooltip material</TooltipContent>
          </Tooltip>

          <Dialog open={active() === "dialog"} onOpenChange={(open) => change("dialog")(open)}>
            <DialogTrigger>dialog anchor</DialogTrigger>
            <DialogContent animation="none">
              <DialogTitle>dialog material</DialogTitle>
              <DialogDescription>Over the saturated backdrop.</DialogDescription>
              <DialogClose>Close dialog</DialogClose>
            </DialogContent>
          </Dialog>

          <Sheet open={active() === "sheet"} onOpenChange={(open) => change("sheet")(open)}>
            <SheetTrigger>sheet anchor</SheetTrigger>
            <SheetContent side="bottom">
              <SheetTitle>sheet material</SheetTitle>
              <SheetDescription>Sheet over the saturated backdrop.</SheetDescription>
              <SheetClose>Close sheet</SheetClose>
            </SheetContent>
          </Sheet>
        </View>
      </View>

      <If when={active() === "toast"}>
        <Overlay anchor={{ x: 520, y: 160 }} placement="bottom" align="end" offset={8}>
          <Toast testID="toast-material">
            <ToastTitle>toast material</ToastTitle>
            <ToastDescription>Toast over the saturated backdrop.</ToastDescription>
          </Toast>
        </Overlay>
      </If>

      <If when={active() === "command"}>
        <Overlay anchor={{ x: 360, y: 210 }} placement="bottom" align="start" offset={8}>
          <Command
            testID="command-material"
            items={ITEMS}
            accessibilityLabel="Material commands"
            searchAccessibilityLabel="Search material commands"
            style={{ width: 300, height: 240 }}
          />
        </Overlay>
      </If>

      <If when={active() === "overlay"}>
        <Overlay
          anchor={{ x: 360, y: 210 }}
          placement="bottom"
          align="start"
          offset={8}
          onPressOutside={() => active.set(null)}
        >
          <SurfaceFrame
            {...surfaceFrameProps({ layer: "toast", popup: true })}
            testID="overlay-material"
            style={overlayStyle}
          >
            <View style={{ gap: 4 }}>
              <Text>overlay material</Text>
              <Text>Overlay + panel over the saturated backdrop.</Text>
            </View>
          </SurfaceFrame>
        </Overlay>
      </If>
    </View>
  );
}

mount(App);
