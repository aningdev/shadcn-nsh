import { mount, signal, Text, View } from "nsh";

import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "../../../packages/ui";

function App() {
  const first = signal("none");
  const second = signal("none");
  const proposed = signal("none");
  const controlled = signal("a");
  const showFirstA = signal(true);
  const showLastC = signal(true);
  const showControlledA = signal(true);

  return (
    <View style={{ padding: 20, gap: 12 }}>
      {/* Removing the selected first tab moves to the next enabled one, skipping B. */}
      <Tabs
        defaultValue="a"
        onValueChange={(value, details) => first.set(`${value}:${details.reason}`)}
      >
        <TabsList>
          <If when={showFirstA()}>
            <TabsTrigger value="a" testID="first-a">
              First A
            </TabsTrigger>
          </If>
          <TabsTrigger value="b" disabled testID="first-b">
            First B
          </TabsTrigger>
          <TabsTrigger value="c" testID="first-c">
            First C
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">
          <Text>First A panel</Text>
        </TabsContent>
        <TabsContent value="c">
          <Text>First C panel</Text>
        </TabsContent>
      </Tabs>
      <Text>{`first=${first()}`}</Text>
      <Button onPress={() => showFirstA.set(false)}>Remove first A</Button>

      {/* Removing the selected last tab has no next, so it moves to the previous enabled one. */}
      <Tabs
        defaultValue="c"
        onValueChange={(value, details) => second.set(`${value}:${details.reason}`)}
      >
        <TabsList>
          <TabsTrigger value="a" testID="second-a">
            Second A
          </TabsTrigger>
          <TabsTrigger value="b" disabled testID="second-b">
            Second B
          </TabsTrigger>
          <If when={showLastC()}>
            <TabsTrigger value="c" testID="second-c">
              Second C
            </TabsTrigger>
          </If>
        </TabsList>
      </Tabs>
      <Text>{`second=${second()}`}</Text>
      <Button onPress={() => showLastC.set(false)}>Remove last C</Button>

      {/* A controlled Tabs only reports the proposal; the app decides whether to take it. */}
      <Tabs
        value={controlled()}
        onValueChange={(value, details) => proposed.set(`${value}:${details.reason}`)}
      >
        <TabsList>
          <If when={showControlledA()}>
            <TabsTrigger value="a" testID="controlled-a">
              Controlled A
            </TabsTrigger>
          </If>
          <TabsTrigger value="b" testID="controlled-b">
            Controlled B
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Text>{`controlled=${controlled()} proposed=${proposed()}`}</Text>
      <Button onPress={() => showControlledA.set(false)}>Remove controlled A</Button>
    </View>
  );
}

mount(App);
