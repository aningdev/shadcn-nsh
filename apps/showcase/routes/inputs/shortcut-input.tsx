// Shortcut input: three tab commands whose recorded shortcuts are bound with `keymap` and counted.
// Two commands on the same keys are in conflict: each row names the other and neither is bound.
// The last cards show the variants and the sizes.
import { effect, keymap, signal, View } from "nsh";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { ShortcutInput } from "@/components/ui/shortcut-input";

import { Caption, DemoCard, DemoPage } from "../../components/kit";

const COMMANDS = [
  { name: "New tab", detail: "Opens a new tab", shortcut: "mod+t" },
  { name: "Close tab", detail: "Closes the current tab", shortcut: "mod+w" },
  { name: "Find in page", detail: "Opens the page search", shortcut: "mod+f" },
];

export function ShortcutInputDemo() {
  const rows = COMMANDS.map((command) => ({
    ...command,
    keys: signal(command.shortcut),
    count: signal(0),
  }));
  // The label, not the text: `mod+t` and a recorded `cmd+t` are the same keys on a Mac.
  const labelOf = (row: (typeof rows)[number]) => (row.keys() ? keymap.label(row.keys()) : "");
  const holder = (row: (typeof rows)[number]) =>
    row.keys() ? rows.find((other) => other !== row && labelOf(other) === labelOf(row)) : undefined;

  for (const row of rows) {
    effect(() => {
      const keys = row.keys();
      if (!keys || holder(row)) return;
      return keymap.bind(keys, () => row.count.set(row.count() + 1));
    });
  }

  return (
    <DemoPage
      title="Shortcut input"
      note={() => `Pressed: ${rows.map((row) => `${row.name} ${row.count()}`).join(", ")}`}
    >
      <DemoCard
        title="Tab shortcuts"
        subtitle="Click a field, then press keys; Backspace clears it. Record the same keys twice to see a conflict"
      >
        <FieldGroup>
          <Each of={rows}>
            {(item) => {
              const row = item();
              return (
                <Field orientation="responsive" invalid={holder(row) !== undefined}>
                  <FieldContent>
                    <FieldLabel>{row.name}</FieldLabel>
                    <FieldDescription>{row.detail}</FieldDescription>
                    <FieldError
                      errors={
                        holder(row)
                          ? [{ message: `${labelOf(row)} is also ${holder(row)?.name}` }]
                          : undefined
                      }
                    />
                  </FieldContent>
                  <View style={{ minWidth: 148 }}>
                    <ShortcutInput
                      value={row.keys()}
                      onValueChange={(value) => row.keys.set(value)}
                    />
                  </View>
                </Field>
              );
            }}
          </Each>
        </FieldGroup>
      </DemoCard>

      <DemoCard title="Variants" subtitle="Default, soft and ghost" testID="variants">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <Each of={["default", "soft", "ghost"] as const}>
            {(variant) => (
              <View style={{ flex: 1, minWidth: 150, gap: 6 }}>
                <Caption>{variant()}</Caption>
                <ShortcutInput
                  variant={variant()}
                  defaultValue="mod+k"
                  accessibilityLabel={`Shortcut ${variant()}`}
                />
              </View>
            )}
          </Each>
        </View>
      </DemoCard>

      <DemoCard title="Sizes" subtitle="The field at each step" testID="sizes">
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}>
          <Each of={["sm", "md", "lg"] as const}>
            {(size) => (
              <View style={{ flex: 1, minWidth: 150, gap: 6 }}>
                <Caption>{size()}</Caption>
                <ShortcutInput
                  size={size()}
                  defaultValue="mod+k"
                  accessibilityLabel={`Shortcut ${size()}`}
                />
              </View>
            )}
          </Each>
        </View>
      </DemoCard>
    </DemoPage>
  );
}
