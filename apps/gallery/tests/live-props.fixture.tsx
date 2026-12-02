import { mount, signal, Text, View } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Alert,
  AlertTitle,
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  Label,
  Switch,
} from "../../../packages/ui";

// Every prop below changes after mount: the parts must follow it, not keep the first value.
function App() {
  const off = signal(false);
  const bad = signal(false);
  const column = signal(false);
  const open = signal<string[]>([]);
  const shown = signal(false);
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Text onPress={() => off.set(!off())}>Toggle off</Text>
      <Text onPress={() => bad.set(!bad())}>Toggle bad</Text>
      <Text onPress={() => column.set(!column())}>Toggle column</Text>
      <Text>{`open=${open().join(",")}`}</Text>
      <Text>{`shown=${shown()}`}</Text>
      <Input testID="input" accessibilityLabel="Name" disabled={off()} invalid={bad()} />
      <Checkbox testID="check" accessibilityLabel="Agree" disabled={off()} />
      <Switch testID="switch" accessibilityLabel="Wifi" disabled={off()} />
      <Label testID="label" disabled={off()}>
        Nickname
      </Label>
      <Alert testID="alert" variant={bad() ? "destructive" : "default"}>
        <AlertTitle>Alert title</AlertTitle>
      </Alert>
      <ButtonGroup orientation={column() ? "vertical" : "horizontal"}>
        <Button>One</Button>
        <ButtonGroupSeparator testID="separator" />
        <Button>Two</Button>
      </ButtonGroup>
      <Accordion value={open()} onChange={({ value }) => open.set(value)}>
        <AccordionItem value="row">
          <AccordionHeader>
            <AccordionTrigger first disabled={off()}>
              Accordion row
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Accordion body</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Collapsible open={shown()} onOpenChange={({ open: next }) => shown.set(next)}>
        <CollapsibleTrigger disabled={off()}>Collapsible row</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Collapsible body</Text>
        </CollapsibleContent>
      </Collapsible>
    </View>
  );
}

mount(App);
