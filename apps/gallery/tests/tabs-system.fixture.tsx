import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { apple } from "../../../packages/theme/themes/apple";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../packages/ui/tabs";

// The Apple theme asks the platform to draw suitable controls; on iOS a plain horizontal TabsList
// is one. The other lists ask for more than the control can draw, and a vertical one is never it.
selectTheme(apple);

function App() {
  const value = signal("day");
  const pressed = signal("none");
  const themed = signal(true);
  return (
    <View>
      <Tabs value={value()} onChange={({ value: next }) => value.set(next)}>
        <TabsList testID="plain-list">
          <TabsTrigger value="day" onPress={() => pressed.set("day")}>
            Day
          </TabsTrigger>
          <TabsTrigger value="week" onPress={() => pressed.set("week")}>
            Week
          </TabsTrigger>
          <TabsTrigger value="month" disabled onPress={() => pressed.set("month")}>
            Month
          </TabsTrigger>
        </TabsList>
        <TabsContent value="day">
          <Text>panel:day</Text>
        </TabsContent>
        <TabsContent value="week">
          <Text>panel:week</Text>
        </TabsContent>
        <TabsContent value="month">
          <Text>panel:month</Text>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="custom">
        <TabsList testID="custom-list">
          <TabsTrigger value="custom">
            <Text>Custom label</Text>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="custom">
          <Text>custom:panel</Text>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="first">
        <TabsList variant="line" testID="line-list">
          <TabsTrigger value="first">Line one</TabsTrigger>
          <TabsTrigger value="second">Line two</TabsTrigger>
        </TabsList>
        <TabsContent value="first">
          <Text>line:first</Text>
        </TabsContent>
        <TabsContent value="second">
          <Text>line:second</Text>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="counted">
        <TabsList testID="counted-list">
          <TabsTrigger value="counted" count={3}>
            Counted
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="small">
        <TabsList size="sm" testID="small-list">
          <TabsTrigger value="small">Small</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="labelled">
        <TabsList accessibilityLabel="Labelled lists" testID="labelled-list">
          <TabsTrigger value="labelled">Labelled</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="styled">
        <TabsList class="gap-1" testID="styled-list">
          <TabsTrigger value="styled">Styled</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs orientation="vertical" defaultValue="overview">
        <TabsList testID="vertical-list">
          <TabsTrigger value="overview" onPress={() => pressed.set("overview")}>
            Overview
          </TabsTrigger>
          <TabsTrigger value="activity" onPress={() => pressed.set("activity")}>
            Activity
          </TabsTrigger>
          <TabsTrigger value="settings" onPress={() => pressed.set("settings")}>
            Settings
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Text>vertical:overview</Text>
        </TabsContent>
        <TabsContent value="activity">
          <Text>vertical:activity</Text>
        </TabsContent>
        <TabsContent value="settings">
          <Text>vertical:settings</Text>
        </TabsContent>
      </Tabs>
      <BaseButton
        testID="theme"
        onPress={() => {
          themed.set(!themed());
          selectTheme(themed() ? apple : null);
        }}
      >
        <Text>Theme</Text>
      </BaseButton>
      <Text>{`value:${value()}|press:${pressed()}`}</Text>
    </View>
  );
}

mount(App);
