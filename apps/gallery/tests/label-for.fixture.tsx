// Gallery fixture for #448: a Label/FieldLabel press activating its control.
import { mount, signal, Text, View } from "nsh";

import {
  Checkbox,
  Field,
  FieldContent,
  FieldLabel,
  Input,
  Label,
  NumberInput,
  OtpInput,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
} from "../../../packages/ui";

function App() {
  const terms = signal(false);
  const termReason = signal("none");
  const fieldTerms = signal(false);
  const ownDisabled = signal(false);
  const single = signal(false);
  const name = signal("");
  const first = signal("");
  const second = signal("");
  const wifi = signal(false);
  const plan = signal("free");
  const wifiWhy = signal("");
  const planWhy = signal("");
  const fruit = signal<string | null>(null);
  const level = signal(20);
  const qty = signal(1);
  const code = signal("");
  return (
    <View>
      <Text>{`terms=${terms()}`}</Text>
      <Text>{`fieldTerms=${fieldTerms()}`}</Text>
      <Text>{`ownDisabled=${ownDisabled()}`}</Text>
      <Text>{`single=${single()}`}</Text>
      <Text>{`first=${first()}`}</Text>
      <Text>{`second=${second()}`}</Text>
      <Text>{`name=${name()}`}</Text>
      <Text>{`wifi=${wifi()}`}</Text>
      <Text>{`plan=${plan()}`}</Text>
      <Text>{`fruit=${fruit() ?? "—"}`}</Text>
      <Text>{`level=${level()}`}</Text>
      <Text>{`qty=${qty()}`}</Text>
      <Text>{`code=${code()}`}</Text>
      <Text>{`terms-reason:${termReason()}`}</Text>
      <Text>{`wifiWhy:${wifiWhy()}`}</Text>
      <Text>{`planWhy:${planWhy()}`}</Text>
      <Checkbox
        id="terms"
        testID="terms"
        checked={terms()}
        onCheckedChange={(checked, details) => {
          terms.set(checked);
          termReason.set(details.reason);
        }}
      >
        <Text>Accept terms</Text>
      </Checkbox>
      <Label testID="terms-label" htmlFor="terms">
        Toggle terms label
      </Label>
      <Label testID="terms-disabled" htmlFor="terms" disabled>
        Disabled terms label
      </Label>
      <Checkbox
        id="own-disabled"
        testID="own-disabled"
        disabled
        checked={ownDisabled()}
        onCheckedChange={(checked) => ownDisabled.set(checked)}
      >
        Own disabled
      </Checkbox>
      <Label testID="own-disabled-label" htmlFor="own-disabled">
        Own disabled label
      </Label>

      <Field disabled>
        <Checkbox id="field-terms" testID="field-terms" checked={fieldTerms()} />
        <FieldLabel testID="field-terms-label" htmlFor="field-terms">
          Disabled field label
        </FieldLabel>
      </Field>

      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel testID="single-label">Only label</FieldLabel>
        </FieldContent>
        <Checkbox
          testID="single"
          checked={single()}
          onCheckedChange={(checked) => single.set(checked)}
        >
          <Text>Only choice</Text>
        </Checkbox>
      </Field>

      <Field>
        <FieldLabel testID="two-label">Two fields label</FieldLabel>
        <Input
          id="first"
          testID="first"
          value={first()}
          onValueChange={(value) => first.set(value)}
        />
        <Input
          id="second"
          testID="second"
          value={second()}
          onValueChange={(value) => second.set(value)}
        />
      </Field>

      <Input id="name" testID="name" value={name()} onValueChange={(value) => name.set(value)} />
      <Label testID="name-label" htmlFor="name">
        Your name label
      </Label>

      <Switch
        id="wifi"
        testID="wifi"
        checked={wifi()}
        onCheckedChange={(event, details) => {
          wifi.set(event);
          wifiWhy.set(`${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <Text>Wi-Fi switch</Text>
      </Switch>
      <Label testID="wifi-label" htmlFor="wifi">
        Wi-Fi label
      </Label>

      <RadioGroup
        value={plan()}
        onValueChange={(value, details) => {
          plan.set(value);
          planWhy.set(`${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <RadioGroupItem id="plan-free" testID="plan-free" value="free">
          <Text>Free plan</Text>
        </RadioGroupItem>
        <RadioGroupItem id="plan-pro" testID="plan-pro" value="pro">
          <Text>Pro plan</Text>
        </RadioGroupItem>
      </RadioGroup>
      <Label testID="plan-label" htmlFor="plan-pro">
        Pro plan label
      </Label>

      <Select value={fruit()} onValueChange={(value) => fruit.set(value)}>
        <SelectTrigger id="fruit" testID="fruit">
          <SelectValue placeholder="Fruit…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="pear">Pear</SelectItem>
        </SelectContent>
      </Select>
      <Label testID="fruit-label" htmlFor="fruit">
        Fruit label
      </Label>

      <Slider
        id="level"
        testID="level"
        value={level()}
        min={0}
        max={100}
        onValueChange={(event) => {
          if (typeof event === "number") level.set(event);
        }}
      />
      <Label testID="level-label" htmlFor="level">
        Level label
      </Label>

      <NumberInput
        id="qty"
        testID="qty"
        accessibilityLabel="Quantity"
        value={qty()}
        min={0}
        max={9}
        onValueChange={(value) => {
          if (value != null) qty.set(value);
        }}
      />
      <Label testID="qty-label" htmlFor="qty">
        Quantity label
      </Label>

      <OtpInput
        id="code"
        testID="code"
        maxLength={4}
        accessibilityLabel="Code"
        value={code()}
        onValueChange={(value) => code.set(value)}
      />
      <Label testID="code-label" htmlFor="code">
        Code label
      </Label>
    </View>
  );
}

mount(App);
