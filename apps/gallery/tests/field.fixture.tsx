import { controlHeight } from "@shadcn-nsh/theme";
import { mount, platform, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
  Label,
  NumberInput,
  OtpInput,
  TimeField,
} from "../../../packages/ui";

function App() {
  const text = signal("");
  const quiet = signal(false);
  const qty = signal(1);
  const code = signal("");
  const done = signal("");
  const bad = signal(false);
  const off = signal(false);
  const start = signal("09:30");
  const renamed = signal(false);
  const errs = signal<{ message?: string }[] | undefined>(undefined);
  const section = signal("Account");
  return (
    <View>
      <Input
        testID="name"
        placeholder="Your name"
        value={text()}
        onValueChange={(value) => text.set(value)}
      />
      <Input testID="quiet" value="Name" readOnly={quiet()} />
      <Text testID="ink" style={{ fontSize: 14 }}>
        Ink
      </Text>
      <BaseButton onPress={() => quiet.set(true)}>
        <Text>Quiet</Text>
      </BaseButton>
      <NumberInput
        testID="qty"
        accessibilityLabel="Quantity"
        value={qty()}
        min={0}
        max={9}
        onValueChange={(value) => {
          if (value != null) qty.set(value);
        }}
      />
      <OtpInput
        testID="code"
        maxLength={4}
        accessibilityLabel="Code"
        value={code()}
        onValueChange={(value) => code.set(value)}
        onComplete={(e) => done.set(e.value)}
      />
      <Text onPress={() => bad.set(!bad())}>Bad</Text>
      <Text onPress={() => off.set(!off())}>Off</Text>
      <Text>{`bad=${bad()}`}</Text>
      <Text>{`off=${off()}`}</Text>
      <Text>{`start=${start()}`}</Text>
      <Text>{`value=${text()}`}</Text>
      <Text>{`quiet=${quiet()}`}</Text>
      <Text>{`qty=${qty()}`}</Text>
      <Text>{`code=${code()}`}</Text>
      <Text>{`done=${done()}`}</Text>
      <Text>{`desktop=${platform.desktop}`}</Text>
      <Text>{`input=${controlHeight.md}`}</Text>
      <Text>{`otp=${platform.desktop ? "36|44|18" : "44|52|20"}`}</Text>
      <Field invalid={bad()}>
        <FieldLabel>Card name</FieldLabel>
        <FieldDescription>As it appears on the card.</FieldDescription>
        <Input testID="named" defaultValue="Ada" />
        <If when={bad()}>
          <FieldError errors={[{ message: "Too short" }]} />
        </If>
      </Field>
      <Field>
        <FieldLabel>Quantity</FieldLabel>
        <NumberInput
          testID="overridden"
          accessibilityLabel="How many"
          value={qty()}
          min={0}
          max={9}
        />
      </Field>
      <Label htmlFor="nickname">Nickname</Label>
      <Input id="nickname" testID="nickname-field" defaultValue="Ada" />
      <Field invalid={bad()} disabled={off()}>
        <FieldLabel testID="assignee-label">Assignee</FieldLabel>
        <Combobox defaultValue="ada">
          <ComboboxContent>
            <ComboboxItem value="ada">Ada</ComboboxItem>
            <ComboboxItem value="grace">Grace Hopper</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field invalid={bad()} disabled={off()}>
        <FieldLabel testID="starts-label">Starts at</FieldLabel>
        <TimeField testID="time" value={start()} onValueChange={(value) => start.set(value)} />
      </Field>
      <Field invalid={(errs()?.length ?? 0) > 0}>
        <FieldLabel>Live error</FieldLabel>
        <Input testID="live-error-input" defaultValue="Ada" />
        <FieldError testID="live-error" errors={errs()} />
      </Field>
      <FieldSet testID="account">
        <FieldLegend>{section()}</FieldLegend>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input testID="email" defaultValue="ada@example.com" />
        </Field>
      </FieldSet>
      <FieldSet testID="labelled" accessibilityLabel="Shipping">
        <FieldLegend>Address</FieldLegend>
        <Field>
          <FieldLabel>Street</FieldLabel>
          <Input testID="street" defaultValue="1 Main" />
        </Field>
      </FieldSet>
      <Field>
        <FieldLabel>{renamed() ? "昵称" : "Handle"}</FieldLabel>
        <Input testID="handle" defaultValue="ada" />
      </Field>
      <Text onPress={() => renamed.set(true)}>Rename label</Text>
      <Text onPress={() => errs.set([{ message: "Must be valid" }])}>Set error</Text>
      <Text onPress={() => errs.set([])}>Clear error</Text>
      <Text onPress={() => section.set("Profile")}>Rename section</Text>
    </View>
  );
}

mount(App);
