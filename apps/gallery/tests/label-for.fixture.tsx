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
  const fieldTerms = signal(false);
  const ownDisabled = signal(false);
  const single = signal(false);
  const name = signal("");
  const first = signal("");
  const second = signal("");
  const wifi = signal(false);
  const plan = signal("free");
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
      <Checkbox
        id="terms"
        testID="terms"
        checked={terms()}
        onChange={(event) => terms.set(event.checked)}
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
        onChange={(event) => ownDisabled.set(event.checked)}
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
          onChange={(event) => single.set(event.checked)}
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
          onChange={(event) => first.set(event.value)}
        />
        <Input
          id="second"
          testID="second"
          value={second()}
          onChange={(event) => second.set(event.value)}
        />
      </Field>

      <Input id="name" testID="name" value={name()} onChange={(event) => name.set(event.value)} />
      <Label testID="name-label" htmlFor="name">
        Your name label
      </Label>

      <Switch
        id="wifi"
        testID="wifi"
        checked={wifi()}
        onChange={(event) => wifi.set(event.checked)}
      >
        <Text>Wi-Fi switch</Text>
      </Switch>
      <Label testID="wifi-label" htmlFor="wifi">
        Wi-Fi label
      </Label>

      <RadioGroup>
        <RadioGroupItem
          id="plan-free"
          testID="plan-free"
          checked={plan() === "free"}
          onChange={() => plan.set("free")}
        >
          <Text>Free plan</Text>
        </RadioGroupItem>
        <RadioGroupItem
          id="plan-pro"
          testID="plan-pro"
          checked={plan() === "pro"}
          onChange={() => plan.set("pro")}
        >
          <Text>Pro plan</Text>
        </RadioGroupItem>
      </RadioGroup>
      <Label testID="plan-label" htmlFor="plan-pro">
        Pro plan label
      </Label>

      <Select value={fruit()} onChange={(event) => fruit.set(event.value)}>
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
        onChange={(event) => {
          if (typeof event.value === "number") level.set(event.value);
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
        onChange={(event) => {
          if (event.value != null) qty.set(event.value);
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
        onChange={(event) => code.set(event.value)}
      />
      <Label testID="code-label" htmlFor="code">
        Code label
      </Label>
    </View>
  );
}

mount(App);
