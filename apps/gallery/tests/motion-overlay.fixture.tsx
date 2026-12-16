// Dialog and Popover over every platform theme, with theme buttons so one fixture covers each.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../packages/ui";

type Theme = Parameters<typeof selectTheme>[0];

function ThemeButton(props: { name: string; theme: Theme }) {
  return <Button onPress={() => selectTheme(props.theme)}>{props.name}</Button>;
}

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        <ThemeButton name="Apple" theme={apple} />
        <ThemeButton name="Material" theme={material} />
        <ThemeButton name="WinUI" theme={winui} />
      </View>
      <Dialog>
        <DialogTrigger>Open Dialog</DialogTrigger>
        <DialogContent testID="motion-dialog">
          <View testID="motion-dialog-inner" style={{ width: 80, height: 40 }} />
          <DialogClose>Close Dialog</DialogClose>
        </DialogContent>
      </Dialog>
      <Popover>
        <PopoverTrigger>Open Popover</PopoverTrigger>
        <PopoverContent testID="motion-popover">
          <View testID="motion-popover-inner" style={{ width: 80, height: 40 }} />
          <Text>Popover body</Text>
        </PopoverContent>
      </Popover>
    </View>
  );
}

mount(App);
