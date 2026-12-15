import { mount, signal, Text, View } from "nsh";

import {
  Button,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioItem,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarGroup,
  ToolbarItem,
  ToolbarOverflow,
} from "../../../packages/ui";

function App() {
  const barWidth = signal(520);
  const bold = signal(true);
  const underline = signal(false);
  const align = signal<"left" | "center" | "right">("left");
  const undoCount = signal(0);
  const redoCount = signal(0);

  const soloWidth = signal(220);
  const soloActive = signal(false);
  // A parent that appends no permanent item: `children` is passed (the key is there) as `false`.
  // The overflow trigger must follow the value.
  const extraItem = signal(false);
  const why = signal("");

  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `underline ${underline() ? "on" : "off"}`}</Text>
      <Text>{() => `align ${align()}`}</Text>
      <Text>{() => `undo ${undoCount()}`}</Text>
      <Text>{() => `redo ${redoCount()}`}</Text>
      <Text>{() => `solo ${soloActive() ? "on" : "off"}`}</Text>
      <Text>{`why=${why()}`}</Text>
      <View style={{ flexDirection: "row", gap: 6 }}>
        <Button onPress={() => barWidth.set(520)}>Width 520</Button>
        <Button onPress={() => barWidth.set(260)}>Width 260</Button>
        <Button onPress={() => barWidth.set(180)}>Width 180</Button>
        <Button onPress={() => soloWidth.set(50)}>Shrink solo</Button>
      </View>

      <View style={{ width: barWidth() }}>
        <Toolbar accessibilityLabel="Overflowing" style={{ alignSelf: "stretch" }}>
          <ToolbarGroup accessibilityLabel="History" fold="none">
            <ToolbarItem
              priority={4}
              menu={<MenuItem onSelect={() => undoCount.set(undoCount() + 1)}>Undo</MenuItem>}
            >
              <Button
                accessibilityLabel="Undo"
                variant="ghost"
                onPress={() => undoCount.set(undoCount() + 1)}
              >
                Undo
              </Button>
            </ToolbarItem>
            <ToolbarItem
              priority={3}
              menu={<MenuItem onSelect={() => redoCount.set(redoCount() + 1)}>Redo</MenuItem>}
            >
              <Button
                accessibilityLabel="Redo"
                variant="ghost"
                onPress={() => redoCount.set(redoCount() + 1)}
              >
                Redo
              </Button>
            </ToolbarItem>
          </ToolbarGroup>
          <ToolbarGroup accessibilityLabel="Marks" fold="none">
            <ToggleGroup
              inset={false}
              multiple
              value={[...(bold() ? ["bold"] : []), ...(underline() ? ["underline"] : [])]}
              onValueChange={(next) => {
                bold.set(next.includes("bold"));
                underline.set(next.includes("underline"));
              }}
            >
              <ToolbarItem foldable={false}>
                <Toggle accessibilityLabel="Bold" value="bold">
                  B
                </Toggle>
              </ToolbarItem>
              <ToolbarItem
                priority={1}
                menu={
                  <MenuCheckboxItem
                    checked={underline()}

                    onCheckedChange={(next) => underline.set(next)}
                  >
                    Underline
                  </MenuCheckboxItem>
                }
              >
                <Toggle accessibilityLabel="Underline" value="underline">
                  U
                </Toggle>
              </ToolbarItem>
            </ToggleGroup>
          </ToolbarGroup>
          <ToolbarGroup accessibilityLabel="Alignment" priority={2} fold="unit">
            <ToggleGroup
              inset={false}
              deselectable={false}
              value={[align()]}
              onValueChange={(next) => {
                const chosen = next[0];
                if (chosen === "left" || chosen === "center" || chosen === "right") {
                  align.set(chosen);
                }
              }}
            >
              <Each of={["left", "center", "right"] as const}>
                {(a) => (
                  <ToolbarItem
                    menu={
                      <MenuRadioItem
                        value={a()}
                        checked={align() === a()}

                        onSelect={() => align.set(a())}
                      >
                        {`Align ${a()}`}
                      </MenuRadioItem>
                    }
                  >
                    <Toggle accessibilityLabel={`Align ${a()}`} value={a()}>
                      {a()[0]!.toUpperCase()}
                    </Toggle>
                  </ToolbarItem>
                )}
              </Each>
            </ToggleGroup>
          </ToolbarGroup>
          <ToolbarOverflow
            accessibilityLabel="More tools"
            onOpenChange={(open, details) =>
              why.set(`${open} ${details.reason} ${details.source ?? "none"}`)
            }
          />
        </Toolbar>
      </View>

      <Button onPress={() => {}}>After overflow</Button>

      {/* Unmeasured item (never laid out): must not block folding of measured items (risk 5). */}
      <View style={{ width: 170 }}>
        <Toolbar accessibilityLabel="Unmeasured guard" style={{ alignSelf: "stretch" }}>
          <ToolbarItem priority={10} menu={<MenuItem onSelect={() => {}}>Never laid out</MenuItem>}>
            <View style={{ display: "none" }} />
          </ToolbarItem>
          <ToolbarItem priority={5} menu={<MenuItem onSelect={() => {}}>Keep me</MenuItem>}>
            <Button accessibilityLabel="Keep tool" variant="ghost" onPress={() => {}}>
              Keep tool
            </Button>
          </ToolbarItem>
          <ToolbarItem priority={0} menu={<MenuItem onSelect={() => {}}>Fold me first</MenuItem>}>
            <Button accessibilityLabel="Fold tool" variant="ghost" onPress={() => {}}>
              Fold tool
            </Button>
          </ToolbarItem>
          <ToolbarOverflow accessibilityLabel="Guard more" />
        </Toolbar>
      </View>

      <View style={{ width: soloWidth() }}>
        <Toolbar accessibilityLabel="Solo overflow" style={{ alignSelf: "stretch" }}>
          <ToolbarItem
            priority={0}
            menu={
              <MenuCheckboxItem
                checked={soloActive()}

                onCheckedChange={(next) => soloActive.set(next)}
              >
                Solo item
              </MenuCheckboxItem>
            }
          >
            <Toggle
              accessibilityLabel="Solo tool"
              pressed={soloActive()}
              onPressedChange={(pressed) => soloActive.set(pressed)}
            >
              Solo
            </Toggle>
          </ToolbarItem>
          <ToolbarOverflow accessibilityLabel="Solo more" />
        </Toolbar>
      </View>

      {/* No permanent items at mount: the trigger has nothing to open and must not be drawn. */}
      <Toolbar accessibilityLabel="Empty extras" style={{ alignSelf: "stretch" }}>
        <Button accessibilityLabel="Plain tool" variant="ghost" onPress={() => {}}>
          Plain tool
        </Button>
        <ToolbarOverflow accessibilityLabel="Empty more">
          {extraItem() && <MenuItem onSelect={() => {}}>Late item</MenuItem>}
        </ToolbarOverflow>
      </Toolbar>
    </View>
  );
}

mount(App);
