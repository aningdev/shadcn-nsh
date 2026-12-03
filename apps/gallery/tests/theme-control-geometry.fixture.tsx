import {
  activeSpec,
  colors,
  control,
  controlHeight,
  currentTheme,
  EDGE_WIDTH,
  faceColor,
  insetEdge,
  outerEdge,
  selectTheme,
  stroke,
  tints,
} from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import materialTheme from "../../../packages/theme/themes/material/index";
import winuiTheme from "../../../packages/theme/themes/winui/index";
import {
  Button,
  Checkbox,
  Progress,
  RadioRing,
  Slider,
  Spinner,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../packages/ui";
import { CheckboxMark } from "../../../packages/ui/lib/choice";
import { controlSize } from "../../../packages/ui/lib/sizes";

/** The theme's rail fill (`rail.face`), resolved for the appearance in use. */
const railFace = () => faceColor(activeSpec().controls.rail.face);

/** A bar's rail as the theme states it: the recipe's height, and whether the shared rail takes a
 * shadow (`rail.shade`), which is what the drawn track hangs off. */
const progressLine = () => `${control("progress").height}/${Boolean(control("rail").shadow)}`;

/** The switch track and the thumb class its look builds from the theme's `switch` recipe. */
function switchLine(small = false) {
  const look = control("switch");
  const width = small ? look.smallWidth : look.width;
  const height = small ? look.smallHeight : look.height;
  const knob = small ? look.knobSmallWidth : look.knobWidth;
  const knobHeight = small ? look.knobSmallHeight : look.knobHeight;
  const ratioW = knob / look.knobWidth;
  const ratioH = knobHeight / look.knobHeight;
  const border = look.edge.off;
  const inset = Math.max(0, (height - knobHeight) / 2 - border);
  const travel = width - 2 * (border + inset) - knob;
  const onKnobWidth = look.knobOnWidth * ratioW;
  const onKnobHeight = look.knobOnHeight * ratioH;
  const pressedW = look.knobPressedWidth * ratioW;
  const pressedH = look.knobPressedHeight * ratioH;
  const hoverW = look.knobHoverWidth * ratioW;
  const hoverH = look.knobHoverHeight * ratioH;
  const of = (size: number, box: number) => Number((size / box).toFixed(4));
  const scale = (w: number, h: number) =>
    of(w, knob) === 1 && of(h, knobHeight) === 1
      ? []
      : of(w, knob) === of(h, knobHeight)
        ? [`scale-[${of(w, knob)}]`]
        : [`scale-x-[${of(w, knob)}]`, `scale-y-[${of(h, knobHeight)}]`];
  const under = (variant: string, utilities: string[]) =>
    utilities.map((utility) => `${variant}:${utility}`);
  const feedback = [
    ...under("checked", scale(onKnobWidth, onKnobHeight)),
    ...under("group-hover", scale(hoverW, hoverH)),
    ...under("active", scale(pressedW, pressedH)),
    ...(look.knobPressedOpacity === 1 ? [] : [`active:opacity-[${look.knobPressedOpacity}]`]),
  ];
  const thumb = [`checked:translate-x-[${travel}px]`, ...feedback].join(" ");
  return small
    ? `${width}x${height}|${knob}|${thumb}`
    : `${width}x${height}|${border}|${knob}|${thumb}`;
}

/**
 * The choice box the shells draw, as the theme's recipe states it: box size, the empty well's
 * face, and the checked dot the shared ring leaves inside `choice.size` (a rendered probe for
 * each, below).
 */
const choiceBox = () => control("choice");

/** The slider's parts as the theme states them: the rail's thickness, the band's, the knob's sizes,
 * the groove's colour and edge, and the inner dot a ringed knob leaves open (the knob less twice
 * the shared ring). */
const sliderLine = () => {
  const sl = control("slider");
  const r = control("rail");
  const dot = control("indicator");
  const inner = dot.dot(sl.knobWidth);
  const dotLine = dot.color === null ? "none" : `${inner.size}/${inner.hover}/${inner.pressed}`;
  return [
    sl.rail,
    sl.band,
    `${sl.knobWidth}x${sl.knobHeight}`,
    Boolean(r.shadow),
    r.face === railFace(),
    r.face === tints.brand,
    r.face === colors.input,
    r.face === colors.secondary,
    dotLine,
  ].join("|");
};

function App() {
  return (
    <View>
      <Text>{`switch=${switchLine()}`}</Text>
      <Text>{`small=${switchLine(true)}`}</Text>
      <Text>{`slider=${sliderLine()}`}</Text>
      <Text>{`choice=${choiceBox().box}|${choiceBox().face ?? "none"}|${control("indicator").dot(choiceBox().size).size}`}</Text>
      <Text>{`progress=${progressLine()}`}</Text>
      <Text>{`line=${controlSize.tabs}|${stroke.hairline}`}</Text>
      {/* The sheet grabber is private to `sheet.tsx`: 36×5 in every theme. */}
      <Text>{`grabber=36x5`}</Text>
      <Text>{`calendar=${controlHeight.md}`}</Text>
      <Text>{`edge=${EDGE_WIDTH}|${outerEdge("red", "none")}|${outerEdge("red", "0 1px 2px black")}|${outerEdge(undefined, "none")}|${insetEdge("red", "none")}`}</Text>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Checkbox accessibilityLabel="Box">Accept</Checkbox>
      {/* The bar itself: the rail the theme's `progress` height and `rail` slots draw. */}
      <Progress testID="progress" value={40} style={{ width: 120 }} accessibilityLabel="Bar" />
      {/* The parts themselves: the band is the root's height, the knob the thumb's size. */}
      <Slider
        testID="slider"
        accessibilityLabel="Slider"
        defaultValue={40}
        style={{ width: 200 }}
      />
      {/* The choice box as a radio ring draws it: its size, the empty well's face and the dot. */}
      <RadioRing testID="choice-box" on={false} />
      <RadioRing testID="choice-on" on />
      {/* The recipe's face itself, for the test to compare the drawn well against. */}
      <View
        testID="choice-face"
        style={{ width: 1, height: 1, backgroundColor: choiceBox().face ?? "transparent" }}
      />
      {/* The underlined strip, drawn: a tab the theme's tab height, the hairline under it the
          theme's `line`. */}
      <Tabs defaultValue="one">
        <TabsList testID="tabs-line" variant="line">
          <TabsTrigger value="one" testID="tabs-line-tab">
            One
          </TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>
      {/* The recipe's hairline itself, for the test to compare the drawn rule against. */}
      <View testID="tabs-line-ink" style={{ width: 1, height: 1, backgroundColor: colors.line }} />
      <Switch accessibilityLabel="Track" />
      <Switch accessibilityLabel="Small track" size="sm" />
      <CheckboxMark mark="check" />
      <RadioRing on />
      <Spinner diameter={40} tint={colors.brand} />
      <Button onPress={() => selectTheme(materialTheme)}>Material</Button>
      <Button onPress={() => selectTheme(winuiTheme)}>WinUI</Button>
      <Button onPress={() => selectTheme(null)}>NSH Gallery</Button>
    </View>
  );
}

mount(App);
