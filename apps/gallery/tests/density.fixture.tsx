import { control, hitTarget } from "@shadcn-nsh/theme";
import { mount, platform, Text, View } from "nsh";

import {
  Button,
  Checkbox,
  menuItemSize,
  Popover,
  PopoverContent,
  RadioGroup,
  RadioGroupItem,
  Switch,
  Toggle,
} from "../../../packages/ui";
import { choiceHitSlop } from "../../../packages/ui/lib/choice";
import { dialogText, dialogTitle } from "../../../packages/ui/lib/popup";

/** Knob travel a switch's thumb class is built from: the track less the knob and the gap at both ends. */
function travel(small = false) {
  const look = control("switch");
  const width = small ? look.smallWidth : look.width;
  const height = small ? look.smallHeight : look.height;
  const knob = small ? look.knobSmallWidth : look.knobWidth;
  const knobHeight = small ? look.knobSmallHeight : look.knobHeight;
  const inset = Math.max(0, (height - knobHeight) / 2 - look.edge.off);
  return width - 2 * (look.edge.off + inset) - knob;
}

/** The hit slop of a switch that stands alone, from the theme's track and its hit target. */
function slop() {
  const look = control("switch");
  const hit = hitTarget();
  if (hit <= 0) return undefined;
  const v = Math.max(0, (hit - look.height) / 2);
  const h = Math.max(0, (hit - look.width) / 2);
  return { top: v, bottom: v, left: h, right: h };
}

function App() {
  const title = dialogTitle();
  const body = dialogText();
  const row = menuItemSize;
  return (
    <View>
      {/* A lone box and ring take `choiceHitSlop`: the slop by size, read from the theme. */}
      <Checkbox accessibilityLabel="Lone box" />
      <RadioGroup accessibilityLabel="Lone choice">
        <RadioGroupItem accessibilityLabel="Lone ring" checked={false} />
      </RadioGroup>
      <Text>{`choice=${[0.8, 1, 1.25].map((scale) => choiceHitSlop(scale) ?? "none").join("|")}`}</Text>
      <Text>{`desktop=${platform.desktop}`}</Text>
      <Button testID="button" variant="secondary">
        Button
      </Button>
      <Text>{`target=${hitTarget()}`}</Text>
      <Toggle accessibilityLabel="Density toggle" />
      <Text>{`travel=${travel()}|${travel(true)}`}</Text>
      <Text>{`slop=${JSON.stringify(slop())}`}</Text>
      <Text>{`track=${control("switch").width}x${control("switch").height}|${control("switch").smallWidth}x${control("switch").smallHeight}`}</Text>
      <Switch accessibilityLabel="Track" />
      <Switch accessibilityLabel="Small track" size="sm" />
      {/* An open popover with a fixed-height child: its panel less the child is twice the padding. */}
      <Popover defaultOpen>
        <PopoverContent testID="popover-panel" style={{ borderWidth: 0 }}>
          <View testID="popover-content" style={{ width: 10, height: 10 }} />
        </PopoverContent>
      </Popover>
      <Text style={title}>Calendar</Text>
      <Text style={body}>Week of May 12.</Text>
      <Text>{`type=${title.fontSize}|${body.fontSize}|${body.lineHeight}`}</Text>
      <Text>{`menu=${row.height}|${row.font}|${row.note}|${row.icon}`}</Text>
    </View>
  );
}

mount(App);
