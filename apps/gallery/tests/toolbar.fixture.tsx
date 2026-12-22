import { resolveSurface } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Link,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarGroup,
  ToolbarItem,
  ToolbarSeparator,
} from "../../../packages/ui";

function App() {
  const bold = signal(0);
  const docs = signal(0);
  const italic = signal(false);
  const locked = signal(false);
  const share = signal(0);
  const marks = signal(false);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `bold ${bold()}`}</Text>
      <Text>{() => `docs ${docs()}`}</Text>
      <Text>{() => `italic ${italic() ? "on" : "off"}`}</Text>
      <Text>{() => `locked ${locked() ? "yes" : "no"}`}</Text>
      <Text>{() => `share ${share()}`}</Text>
      <Text>{() => `marks ${marks() ? "on" : "off"}`}</Text>
      <View
        testID="track-swatch"
        style={{
          width: 1,
          height: 1,
          backgroundColor: resolveSurface({ role: "inset" }).style.backgroundColor,
        }}
      />
      <Toolbar testID="formatting" accessibilityLabel="Formatting">
        <ToolbarGroup accessibilityLabel="Marks">
          <Button accessibilityLabel="Bold" variant="ghost" onPress={() => bold.set(bold() + 1)}>
            Bold
          </Button>
          <Toggle
            accessibilityLabel="Italic"
            pressed={italic()}
            onPressedChange={(pressed) => italic.set(pressed)}
          >
            Italic
          </Toggle>
        </ToolbarGroup>
        <ToolbarSeparator />
        <Link
          accessibilityLabel="Docs"
          href="https://nsh.dev"
          openWith="app"
          onPress={() => docs.set(docs() + 1)}
        >
          Docs
        </Link>
        <Button accessibilityLabel="Off" disabled>
          Off
        </Button>
      </Toolbar>
      <Button onPress={() => locked.set(true)}>Lock</Button>
      <Toolbar accessibilityLabel="Review" disabled={locked()}>
        <Button accessibilityLabel="Approve" onPress={() => docs.set(docs() + 1)}>
          Approve
        </Button>
      </Toolbar>
      {/* One run of this bar is locked on its own: the group hands its lock down to its items. */}
      <Toolbar accessibilityLabel="Share">
        <Button
          accessibilityLabel="Copy link"
          variant="ghost"
          onPress={() => share.set(share() + 1)}
        >
          Copy link
        </Button>
        <ToolbarGroup accessibilityLabel="Delivery" disabled>
          <Button accessibilityLabel="Send" variant="ghost" onPress={() => share.set(share() + 1)}>
            Send
          </Button>
        </ToolbarGroup>
      </Toolbar>
      {/* A group's own `disabled` reaches its toggles: none of them carries one. */}
      <ToggleGroup
        disabled
        value={marks() ? ["b"] : []}
        onValueChange={(next) => marks.set(next.includes("b"))}
      >
        <Toggle value="b">B</Toggle>
        <Toggle value="i">I</Toggle>
      </ToggleGroup>
      {/* A `ToolbarItem`'s own `class` and `style` land on the box it stands in. */}
      <Toolbar accessibilityLabel="Sizing">
        <ToolbarItem class="opacity-50">
          <Button accessibilityLabel="Classed">Classed</Button>
        </ToolbarItem>
        <ToolbarItem style={{ opacity: 0.25 }}>
          <Button accessibilityLabel="Styled">Styled</Button>
        </ToolbarItem>
      </Toolbar>
    </View>
  );
}

mount(App);
