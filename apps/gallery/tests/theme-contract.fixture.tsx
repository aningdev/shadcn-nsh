import { currentTheme, resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { ALL_THEMES } from "../../../packages/theme/themes/index";
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../packages/ui";
import { SurfaceFrame, surfaceFrameProps } from "./surface-frame";

function App() {
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        <Each of={ALL_THEMES} key={(theme) => theme.id}>
          {(theme) => (
            <Button testID={`select-${theme().id}`} onPress={() => selectTheme(theme())}>
              {theme().id}
            </Button>
          )}
        </Each>
      </View>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Button testID="button" variant="secondary">
        Probe
      </Button>
      <Input testID="input" placeholder="Field" />
      <View testID="card-surface" style={resolveSurface({ role: "card" }).style}>
        <Text>Card surface</Text>
      </View>
      <Card testID="card">
        <CardContent>
          <Text>Card body</Text>
        </CardContent>
      </Card>
      <SurfaceFrame {...surfaceFrameProps({ layer: "modal" })} testID="modal-surface">
        <Text>Modal surface</Text>
      </SurfaceFrame>
      <Popover>
        <PopoverTrigger testID="popover-trigger">Open popover</PopoverTrigger>
        <PopoverContent testID="popover">
          <Text>Popover body</Text>
        </PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger testID="dialog-trigger">Open dialog</DialogTrigger>
        <DialogContent testID="dialog" animation="none">
          <DialogTitle>Probe dialog</DialogTitle>
          <Text>Dialog body</Text>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
