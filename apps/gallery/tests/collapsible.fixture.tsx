import { mount, signal, Text, View } from "nsh";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../packages/ui/collapsible";

function App() {
  const open = signal(false);
  const last = signal("");
  return (
    <View>
      <Text>{`last=${last()}`}</Text>
      {/* Written the other way round: the content learns of the trigger that follows it. */}
      <Collapsible
        onOpenChange={(next, details) =>
          last.set(`${next} ${details.reason} ${details.source ?? "none"}`)
        }
      >
        <CollapsibleContent>
          <Text>Reversed body</Text>
        </CollapsibleContent>
        <CollapsibleTrigger>Reversed</CollapsibleTrigger>
      </Collapsible>
      <Collapsible>
        <CollapsibleTrigger chevron="down">
          <Text>★</Text>
          <View style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
            <Text>Trash</Text>
            <Text>Emptied after 30 days</Text>
          </View>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Nothing in it.</Text>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible open={open()} onOpenChange={(next) => open.set(next)}>
        <CollapsibleTrigger disabled>Locked</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Locked body</Text>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible>
        <CollapsibleTrigger chevron="along">Along</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Along body</Text>
        </CollapsibleContent>
      </Collapsible>
    </View>
  );
}

mount(App);
