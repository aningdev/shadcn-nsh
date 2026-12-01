import { colors } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { Field, FieldLabel } from "../../../packages/ui";

function App() {
  return (
    <View>
      <Field>
        <FieldLabel>Title</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <FieldLabel>In a row</FieldLabel>
      </Field>
      <Text testID="ink">{`ink:${colors.foreground}`}</Text>
    </View>
  );
}

mount(App);
