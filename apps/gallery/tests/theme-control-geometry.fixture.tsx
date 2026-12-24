import {
  activeSpec,
  colors,
  control,
  controlHeight,
  currentTheme,
  EDGE_WIDTH,
  metrics,
  outerEdge,
  selectTheme,
  stroke,
  tints,
} from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { faceColor, insetEdge } from "../../../packages/theme/runtime/surfaces";
import materialTheme from "../../../packages/theme/themes/material/index";
import retrouiTheme from "../../../packages/theme/themes/retroui/index";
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

/** The theme's rail fill (`track.face`), resolved for the appearance in use. */
const railFace = () => faceColor(activeSpec().controls.track.face);

/** A bar's rail as the theme states it: the recipe's height, and whether the shared rail takes a
 * shadow (`track.shade`), which is what the drawn track hangs off. */
const progressLine = () => `${control("progress").height}/${Boolean(control("track").shadow)}`;

/** The switch track and the thumb class its look builds from the theme's `switch` recipe. */
function switchLine(small = false) {
  const look = control("switch");
  const width = small ? look.smallWidth : look.width;
  const height = small ? look.smallHeight : look.height;
  const thumbBox = small ? look.thumbSmallWidth : look.thumbWidth;
  const thumbHeight = small ? look.thumbSmallHeight : look.thumbHeight;
  const ratioW = thumbBox / look.thumbWidth;
  const ratioH = thumbHeight / look.thumbHeight;
  const border = look.edge.off;
  const inset = Math.max(0, (height - thumbHeight) / 2 - border);
  const travel = width - 2 * (border + inset) - thumbBox;
  const onThumbWidth = look.thumbOnWidth * ratioW;
  const onThumbHeight = look.thumbOnHeight * ratioH;
  const pressedW = look.thumbPressWidth * ratioW;
  const pressedH = look.thumbPressHeight * ratioH;
  const hoverW = look.thumbHoverWidth * ratioW;
  const hoverH = look.thumbHoverHeight * ratioH;
  const of = (size: number, box: number) => Number((size / box).toFixed(4));
  const scale = (w: number, h: number) =>
    of(w, thumbBox) === 1 && of(h, thumbHeight) === 1
      ? []
      : of(w, thumbBox) === of(h, thumbHeight)
        ? [`scale-[${of(w, thumbBox)}]`]
        : [`scale-x-[${of(w, thumbBox)}]`, `scale-y-[${of(h, thumbHeight)}]`];
  const under = (variant: string, utilities: string[]) =>
    utilities.map((utility) => `${variant}:${utility}`);
  const feedback = [
    ...under("checked", scale(onThumbWidth, onThumbHeight)),
    ...under("group-hover", scale(hoverW, hoverH)),
    ...under("active", scale(pressedW, pressedH)),
    ...(look.thumbPressOpacity === 1 ? [] : [`active:opacity-[${look.thumbPressOpacity}]`]),
  ];
  const thumb = [`checked:translate-x-[${travel}px]`, ...feedback].join(" ");
  return small
    ? `${width}x${height}|${thumbBox}|${thumb}`
    : `${width}x${height}|${border}|${thumbBox}|${thumb}`;
}

/**
 * The choice box the shells draw, as the theme's recipe states it: box size, the empty well's
 * face, and the checked dot the shared ring leaves inside the box's outer size, `choice.box`,
 * the same base the ring and the dot share (a rendered probe for each, below).
 */
const choiceBox = () => control("choice");

/** The slider's parts as the theme states them: the rail's thickness, the band's, the thumb's sizes,
 * the groove's colour and edge, and the inner dot a ringed thumb leaves open (the thumb less twice
 * the shared ring). */
const sliderLine = () => {
  const sl = control("slider");
  const r = control("track");
  const dot = control("dot");
  const inner = dot.dot(sl.thumbWidth);
  const dotLine = dot.color === null ? "none" : `${inner.size}/${inner.hover}/${inner.pressed}`;
  return [
    sl.height,
    sl.band,
    `${sl.thumbWidth}x${sl.thumbHeight}`,
    Boolean(r.shadow),
    r.face === railFace(),
    r.face === tints.primary,
    r.face === colors.input,
    r.face === colors.secondary,
    dotLine,
  ].join("|");
};

function App() {
  return (
    <View>
      <Text>{`switch=${switchLine()}`}</Text>
      <Text>{`corner=${control("switch").corner}/${control("switch").thumbCorner}`}</Text>
      <Text>{`small=${switchLine(true)}`}</Text>
      <Text>{`slider=${sliderLine()}`}</Text>
      <Text>{`choice=${choiceBox().box}|${choiceBox().face ?? "none"}|${control("dot").dot(choiceBox().box).size}`}</Text>
      <Text>{`progress=${progressLine()}`}</Text>
      <Text>{`line=${metrics.height.md}|${stroke.hairline}`}</Text>
      {/* The sheet grabber is private to `sheet.tsx`: 36×5 in every theme. */}
      <Text>{`grabber=36x5`}</Text>
      <Text>{`calendar=${controlHeight.md}`}</Text>
      <Text>{`edge=${EDGE_WIDTH}|${outerEdge("red", "none")}|${outerEdge("red", "0 1px 2px black")}|${outerEdge(undefined, "none")}|${insetEdge("red", "none")}`}</Text>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Checkbox accessibilityLabel="Box">Accept</Checkbox>
      {/* The bar itself: the rail the theme's `progress` height and `track` slots draw. */}
      <Progress testID="progress" value={40} style={{ width: 120 }} accessibilityLabel="Bar" />
      {/* The parts themselves: the band is the root's height, the thumb the thumb's size. */}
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
      <Checkbox accessibilityLabel="Mark" checked onCheckedChange={() => {}}>
        Mark
      </Checkbox>
      <RadioRing on />
      <Spinner diameter={40} tint={colors.primaryInk} />
      <Button onPress={() => selectTheme(materialTheme)}>Material</Button>
      <Button onPress={() => selectTheme(winuiTheme)}>WinUI</Button>
      <Button onPress={() => selectTheme(retrouiTheme)}>RetroUI</Button>
      <Button onPress={() => selectTheme(null)}>NSH Gallery</Button>
    </View>
  );
}

mount(App);
