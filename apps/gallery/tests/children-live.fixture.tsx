import { mount, signal, Text, View } from "nsh";

import * as UI from "../../../packages/ui";
import { createNavStack, NavStack, WindowPaneContext } from "../../../packages/ui/nav-stack";

function Made(props: { name: string }) {
  return <Text>{`made ${props.name}`}</Text>;
}
function Pane() {
  return <Text>{`pane=${WindowPaneContext()?.column ?? "none"}`}</Text>;
}
const nav = createNavStack([{ name: "root" }]);

function App() {
  const sheet = signal(false);
  const dialog = signal(false);
  const root = signal(false);
  const picked = signal(0);
  return (
    <UI.SplitView
      sidebar={<Text>Side</Text>}
      detail={
        <NavStack state={nav}>
          {() => (
            <UI.SplitViewDetail title="D" header={<Pane />}>
              <View style={{ padding: 12, gap: 8 }}>
                <Text>{`picked ${picked()}`}</Text>
                <UI.FieldError>Enter a name</UI.FieldError>
                <UI.Sheet>
                  <UI.SheetTrigger>Sheet</UI.SheetTrigger>
                  <UI.SheetContent accessibilityLabel="S">
                    <UI.SheetHeader>
                      <UI.SheetTitle>Head</UI.SheetTitle>
                    </UI.SheetHeader>
                    <UI.Button onPress={() => sheet.set(!sheet())}>Swap sheet</UI.Button>
                    {sheet() ? <Made name="s2" /> : <Made name="s1" />}
                  </UI.SheetContent>
                </UI.Sheet>
                <UI.Sheet>
                  <UI.SheetTrigger>Lone</UI.SheetTrigger>
                  <UI.SheetContent accessibilityLabel="L">
                    {sheet() ? (
                      <Made name="l2" />
                    ) : (
                      <UI.Button onPress={() => sheet.set(true)}>Swap lone</UI.Button>
                    )}
                  </UI.SheetContent>
                </UI.Sheet>
                <UI.Dialog>
                  <UI.DialogTrigger>Dialog</UI.DialogTrigger>
                  <UI.DialogContent accessibilityLabel="Dl" animation="none">
                    {dialog() ? (
                      <Made name="d2" />
                    ) : (
                      <UI.Button onPress={() => dialog.set(true)}>Swap dialog</UI.Button>
                    )}
                  </UI.DialogContent>
                </UI.Dialog>
                <UI.Button onPress={() => root.set(true)}>Swap root</UI.Button>
                <UI.Popover>{root() ? <Made name="r2" /> : <Made name="r1" />}</UI.Popover>
                <UI.Toolbar accessibilityLabel="Tools">
                  <UI.ToolbarOverflow testID="more" accessibilityLabel="More">
                    <UI.MenuItem value="x" onSelect={() => picked.set(picked() + 1)}>
                      Extra
                    </UI.MenuItem>
                  </UI.ToolbarOverflow>
                </UI.Toolbar>
              </View>
            </UI.SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
