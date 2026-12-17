import { Text, View, signal } from "nsh";

// Forms: Input, Select, Checkbox, RadioGroup, Switch and Slider.
import { Checkbox } from "@/packages/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/packages/ui/field";
import { Input } from "@/packages/ui/input";
import { RadioGroup, RadioGroupItem } from "@/packages/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Slider } from "@/packages/ui/slider";
import { Switch } from "@/packages/ui/switch";

import { boardStyle, itemStyle } from "./layout";

const PLANS = [
  { value: "starter", label: "Starter" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
] as const;

export function FormsBoard() {
  const name = signal("Ada Lovelace");
  const plan = signal("pro");
  const notifications = signal(true);
  const updates = signal(false);
  const volume = signal(60);

  return (
    <View style={boardStyle()}>
      <Field style={itemStyle()}>
        <FieldLabel>Name</FieldLabel>
        <FieldDescription>An Input with a controlled value.</FieldDescription>
        <Input
          value={name()}
          onValueChange={(value) => name.set(value)}
          placeholder="Type a name"
          accessibilityLabel="Name"
        />
      </Field>

      <Field style={itemStyle()}>
        <FieldLabel>Plan</FieldLabel>
        <FieldDescription>A Select over three options.</FieldDescription>
        <Select
          value={plan()}
          placeholder="Choose a plan"
          onValueChange={(next) => {
            if (next !== null) plan.set(next);
          }}
        >
          <SelectTrigger variant="default" style={{ width: "100%" }} />
          <SelectContent listAccessibilityLabel="Plan">
            <Each of={PLANS}>
              {(item) => <SelectItem value={item().value}>{item().label}</SelectItem>}
            </Each>
          </SelectContent>
        </Select>
      </Field>

      <Field style={itemStyle()}>
        <FieldLabel>Radio group</FieldLabel>
        <FieldDescription>One of three plans, as radios.</FieldDescription>
        <RadioGroup
          accessibilityLabel="Billing plan"
          value={plan()}
          onValueChange={(value) => plan.set(value)}
        >
          <Each of={PLANS}>
            {(item) => <RadioGroupItem value={item().value}>{item().label}</RadioGroupItem>}
          </Each>
        </RadioGroup>
      </Field>

      <Field style={itemStyle()}>
        <FieldLabel>Notifications</FieldLabel>
        <FieldDescription>A checkbox and a switch.</FieldDescription>
        <View style={{ gap: 10 }}>
          <Checkbox checked={updates()} onCheckedChange={(checked) => updates.set(checked)}>
            Email me updates
          </Checkbox>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text>Push notifications</Text>
            <Switch
              checked={notifications()}
              accessibilityLabel="Notifications"
              onCheckedChange={(checked) => notifications.set(checked)}
            />
          </View>
        </View>
      </Field>

      <Field style={itemStyle()}>
        <FieldLabel>Volume</FieldLabel>
        <FieldDescription>A Slider from 0 to 100.</FieldDescription>
        <Slider
          value={volume()}
          min={0}
          max={100}
          step={5}
          onValueChange={(value) => volume.set(value as number)}
          accessibilityLabel="Volume"
        />
      </Field>
    </View>
  );
}
