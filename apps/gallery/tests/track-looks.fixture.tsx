// Every built-in theme's track-like controls: a tab list, a toggle group, a toolbar, a switch off and
// on, a slider, a progress bar, a checkbox and a radio, so a test can read what each draws.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Button,
  Checkbox,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
  ToggleGroup,
  Toolbar,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Button onPress={() => selectTheme(nshGallery)}>Theme nsh-gallery</Button>
        <Button onPress={() => selectTheme(shadcn)}>Theme shadcn</Button>
        <Button onPress={() => selectTheme(solidGlass)}>Theme solid-glass</Button>
        <Button onPress={() => selectTheme(apple)}>Theme apple</Button>
        <Button onPress={() => selectTheme(material)}>Theme material</Button>
        <Button onPress={() => selectTheme(winui)}>Theme winui</Button>
      </View>
      <Tabs defaultValue="a">
        <TabsList testID="tabs">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>
      <ToggleGroup testID="group" accessibilityLabel="Group" defaultValue={["x"]}>
        <Toggle value="x">X</Toggle>
        <Toggle value="y">Y</Toggle>
      </ToggleGroup>
      <Toolbar testID="toolbar" accessibilityLabel="Tools">
        <Toggle>T</Toggle>
      </Toolbar>
      <Switch testID="switch-off" accessibilityLabel="Off" checked={false} />
      <Switch testID="switch-on" accessibilityLabel="On" checked />
      <Slider testID="slider" accessibilityLabel="Level" defaultValue={40} />
      <Progress testID="progress" value={40} />
      <Checkbox testID="checkbox" accessibilityLabel="Box" checked={false} />
      <RadioGroup testID="radio" accessibilityLabel="Radio" defaultValue="r">
        <RadioGroupItem testID="radio-item" value="r" accessibilityLabel="R" />
      </RadioGroup>
    </View>
  );
}

mount(App);
