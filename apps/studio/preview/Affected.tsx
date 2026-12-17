import { Text, View, signal } from "nsh";

// Affected: a compact strip above every preview board that shows fixed samples for the control
// whose edit was committed last, so a change's reach is visible without hunting the boards.
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { Card, CardContent } from "@/packages/ui/card";
import { Checkbox } from "@/packages/ui/checkbox";
import { Input } from "@/packages/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Switch } from "@/packages/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";
import { Toast, ToastIcon, ToastTitle } from "@/packages/ui/toast";

import { lastEdit } from "../state";

const ROW = { flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" } as const;

function CornerSamples() {
  return (
    <View style={ROW}>
      <Button>Button</Button>
      <Input defaultValue="Input" accessibilityLabel="Corner input" />
      <Card>
        <CardContent>
          <Text>Card</Text>
        </CardContent>
      </Card>
      <Badge>Badge</Badge>
    </View>
  );
}

function SizeSamples() {
  return (
    <View style={ROW}>
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Input defaultValue="Input" accessibilityLabel="Size input" />
      <Select placeholder="Select">
        <SelectTrigger variant="default" />
        <SelectContent>
          <SelectItem value="one">One</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

function BorderSamples() {
  return (
    <View style={ROW}>
      <Input defaultValue="Input" accessibilityLabel="Border input" />
      <Card>
        <CardContent>
          <Text>Card</Text>
        </CardContent>
      </Card>
      <Checkbox checked={false}>Checkbox</Checkbox>
    </View>
  );
}

function ShadowSamples() {
  return (
    <View style={ROW}>
      <Card>
        <CardContent>
          <Text>Card</Text>
        </CardContent>
      </Card>
      <Toast type="info">
        <ToastIcon />
        <ToastTitle>Floating surface</ToastTitle>
      </Toast>
    </View>
  );
}

function InteractionSamples() {
  const tab = signal("one");
  const on = signal(true);
  return (
    <View style={ROW}>
      <Input autoFocus defaultValue="Focused" accessibilityLabel="Focused input" />
      <Tabs value={tab()} onValueChange={(value) => tab.set(value)}>
        <TabsList variant="line">
          <TabsTrigger value="one">Tabs</TabsTrigger>
          <TabsTrigger value="two">Other</TabsTrigger>
        </TabsList>
      </Tabs>
      <Switch
        checked={on()}
        onCheckedChange={(checked) => on.set(checked)}
        accessibilityLabel="Interaction switch"
      />
    </View>
  );
}

function MotionSamples() {
  const on = signal(false);
  return (
    <View style={ROW}>
      <Button variant="outline" onPress={() => on.set(!on())}>
        Replay
      </Button>
      <Switch
        checked={on()}
        onCheckedChange={(checked) => on.set(checked)}
        accessibilityLabel="Motion switch"
      />
    </View>
  );
}

function ColorFontSamples() {
  return (
    <View style={ROW}>
      <Button>Button</Button>
      <Badge>Badge</Badge>
      <Alert variant="default">
        <AlertTitle>Alert</AlertTitle>
        <AlertDescription>Body text follows the theme.</AlertDescription>
      </Alert>
      <Text>Body text</Text>
    </View>
  );
}

export function AffectedStrip() {
  return (
    <If when={lastEdit() !== null}>
      <View style={{ gap: 10, width: "100%" }}>
        <Text role="header" accessibilityLevel={2}>
          Affected
        </Text>
        <View style={ROW}>
          <If when={lastEdit() === "corner"}>
            <CornerSamples />
          </If>
          <If when={lastEdit() === "size"}>
            <SizeSamples />
          </If>
          <If when={lastEdit() === "border" || lastEdit() === "borderContrast"}>
            <BorderSamples />
          </If>
          <If when={lastEdit() === "shadow"}>
            <ShadowSamples />
          </If>
          <If when={lastEdit() === "interaction"}>
            <InteractionSamples />
          </If>
          <If when={lastEdit() === "speed" || lastEdit() === "bounce"}>
            <MotionSamples />
          </If>
          <If when={lastEdit() === "colors" || lastEdit() === "fonts"}>
            <ColorFontSamples />
          </If>
        </View>
      </View>
    </If>
  );
}
