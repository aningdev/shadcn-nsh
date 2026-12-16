import { Ellipsis } from "lucide";
import { mount, signal, Text, token, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const last = signal("");
  const off = signal(false);
  const openB = signal(0);
  const square = signal(false);
  const loud = signal(false);
  return (
    <View>
      <Text>{() => `changes ${changes()}`}</Text>
      <Text>{`last=${last()}`}</Text>
      <Text>{() => `custom pressed ${openB()}`}</Text>
      <Text>after</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Popover
        onOpenChange={(open, details) => {
          changes.set(changes() + 1);
          last.set(`${open} ${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <PopoverTrigger variant="outline">Open A</PopoverTrigger>
        <PopoverContent>
          <Text>Body A</Text>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>
          <View
            role="button"
            accessibilityLabel="Open B"
            onPress={() => openB.set(openB() + 1)}
            expandedStyle={{ backgroundColor: token("accent") }}
          >
            <Text>Open B</Text>
          </View>
        </PopoverTrigger>
        <PopoverContent>
          <Text>Body B</Text>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger disabled={off()}>Open C</PopoverTrigger>
        <PopoverContent>
          <Text>Body C</Text>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger>
          <View role="button" accessibilityLabel="Open D" accessibilityState={{ disabled: off() }}>
            <Text>Open D</Text>
          </View>
        </PopoverTrigger>
        <PopoverContent>
          <Text>Body D</Text>
        </PopoverContent>
      </Popover>
      <BaseButton onPress={() => square.set(!square())}>
        <Text>Resize</Text>
      </BaseButton>
      <BaseButton onPress={() => loud.set(!loud())}>
        <Text>Retone</Text>
      </BaseButton>
      <Popover>
        <PopoverTrigger
          size={square() ? undefined : "lg"}
          icon={square() ? Ellipsis : undefined}
          variant={loud() ? "default" : "secondary"}
          accessibilityLabel={square() ? "Shapes" : undefined}
          testID="shape-trigger"
        >
          {square() ? undefined : "Shapes"}
        </PopoverTrigger>
        <PopoverContent>
          <Text>Shape body</Text>
        </PopoverContent>
      </Popover>
    </View>
  );
}

mount(App);
