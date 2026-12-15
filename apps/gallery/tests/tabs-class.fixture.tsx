// A tab strip's look is classes, so the app's own `class` (and its state variants) restyle it
// where it is used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { Badge, Tabs, TabsList, TabsTrigger } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <View testID="ref-fill" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <Text testID="ref-ink" class="text-destructive">
        reference
      </Text>

      <Tabs defaultValue="plain">
        <TabsList testID="track">
          <TabsTrigger value="plain">Plain</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="over">
        <TabsList testID="track-over" class="bg-destructive">
          <TabsTrigger value="over">Over</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="styled">
        <TabsList
          testID="track-styled"
          class="bg-destructive"
          style={{ backgroundColor: colors.accent }}
        >
          <TabsTrigger value="styled">Styled</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="accent">
        <TabsList testID="track-accent" style={{ backgroundColor: colors.accent }}>
          <TabsTrigger value="accent">Accent</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* The label's ink is the tab's, so a class on the tab reaches the text inside it. */}
      <Tabs defaultValue="chosen">
        <TabsList>
          <TabsTrigger value="label">Label plain</TabsTrigger>
          <TabsTrigger value="ink" class="text-destructive">
            Label ink
          </TabsTrigger>
          <TabsTrigger value="chosen" class="selected:text-destructive">
            Label on
          </TabsTrigger>
          <TabsTrigger value="off" class="selected:text-destructive">
            Label off
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Tabs defaultValue="count">
        <TabsList>
          <TabsTrigger value="count">
            Count
            <Badge class="text-destructive">7</Badge>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* The underline's hairline is a part of its own: `ruleClass`. */}
      <Tabs defaultValue="hairline">
        <TabsList variant="line" testID="rule-over" ruleClass="bg-destructive">
          <TabsTrigger value="hairline">Hairline</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="hairline-plain">
        <TabsList variant="line" testID="rule">
          <TabsTrigger value="hairline-plain">Hairline plain</TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  );
}

mount(App);
