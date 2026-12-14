import { Heart } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Badge,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  IconButton,
  RadioGroup,
  RadioGroupItem,
  RoundButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Separator,
} from "../../../packages/ui";

// Every axis below changes after mount: the part must follow it, not keep the value it had when
// it was made.
function App() {
  const outline = signal(false);
  const small = signal(false);
  const raised = signal(false);
  const round = signal(false);
  const big = signal(false);
  const wide = signal(false);
  const tile = signal(false);
  const off = signal(false);
  const selectTitle = signal("Alpha");
  const itemOff = signal(false);
  const triggerOutline = signal(false);
  const comboTitle = signal("One");
  const dialogTitle = signal("First title");
  const dialogAction = signal("Keep");

  return (
    <View style={{ padding: 12, gap: 10 }}>
      <Text onPress={() => outline.set(!outline())}>Toggle outline</Text>
      <Text onPress={() => small.set(!small())}>Toggle small</Text>
      <Text onPress={() => raised.set(!raised())}>Toggle raised</Text>
      <Text onPress={() => round.set(!round())}>Toggle round</Text>
      <Text onPress={() => big.set(!big())}>Toggle big</Text>
      <Text onPress={() => wide.set(!wide())}>Toggle wide</Text>
      <Text onPress={() => tile.set(!tile())}>Toggle tile</Text>
      <Text onPress={() => off.set(!off())}>Toggle off</Text>
      <Text onPress={() => selectTitle.set(selectTitle() === "Alpha" ? "Beta" : "Alpha")}>
        Toggle select title
      </Text>
      <Text onPress={() => itemOff.set(!itemOff())}>Toggle item off</Text>
      <Text onPress={() => triggerOutline.set(!triggerOutline())}>Toggle trigger outline</Text>
      <Text onPress={() => comboTitle.set(comboTitle() === "One" ? "Renamed one" : "One")}>
        Toggle combo title
      </Text>
      <Text
        onPress={() =>
          dialogTitle.set(dialogTitle() === "First title" ? "Second title" : "First title")
        }
      >
        Toggle dialog title
      </Text>
      <Text onPress={() => dialogAction.set(dialogAction() === "Keep" ? "Later" : "Keep")}>
        Toggle dialog action
      </Text>

      <Badge
        testID="badge"
        variant={outline() ? "outline" : "default"}
        size={small() ? "sm" : "default"}
      >
        New
      </Badge>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <IconButton
          testID="icon"
          variant={raised() ? "secondary" : "ghost"}
          icon={Heart}
          accessibilityLabel="Like"
        />
        <RoundButton
          testID="round"
          variant={round() ? "secondary" : "default"}
          diameter={wide() ? 40 : 24}
          icon={Heart}
          accessibilityLabel="Play"
        />
      </View>

      <Checkbox testID="check" accessibilityLabel="Agree" size={big() ? "lg" : "default"} />
      <View testID="check-wrap">
        <Checkbox
          testID="check-tile"
          accessibilityLabel="Photos"
          variant={tile() ? "tile" : "default"}
        >
          Photos
        </Checkbox>
      </View>

      <RadioGroup accessibilityLabel="Plan">
        <RadioGroupItem
          testID="radio"
          accessibilityLabel="Plan a"
          value="a"
          size={big() ? "lg" : "default"}
        />
        <View testID="radio-wrap">
          <RadioGroupItem
            testID="radio-tile"
            accessibilityLabel="Plan b"
            value="b"
            indicator={false}
            variant={tile() ? "tile" : "default"}
          >
            Plan b
          </RadioGroupItem>
        </View>
      </RadioGroup>

      <Separator testID="sep" decorative={!off()} />

      <Select defaultValue="a">
        <SelectTrigger testID="select-trigger" variant={triggerOutline() ? "outline" : "default"}>
          Open select
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">{selectTitle()}</SelectItem>
          <SelectItem value="b" disabled={itemOff()}>
            Other
          </SelectItem>
        </SelectContent>
      </Select>

      <Combobox defaultValue="1">
        <ComboboxTrigger testID="combo-trigger" disabled={off()}>
          Open combobox
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxItem value="1">{comboTitle()}</ComboboxItem>
          <ComboboxItem value="2">Other item</ComboboxItem>
        </ComboboxContent>
      </Combobox>

      <AlertDialog onAction={() => {}}>
        <AlertDialogTrigger testID="dialog-open">Open alert</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogTitle()}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction id="keep">{dialogAction()}</AlertDialogAction>
            <AlertDialogAction id="go" role="destructive">
              Go
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}

mount(App);
