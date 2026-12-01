import { mount, signal, Text, type InputRef } from "nsh";

import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "../../../packages/ui";

function App() {
  const query = signal("");
  const draft = signal("");
  // The app's own refs on the controls: a shortcut or a request focuses them from code.
  // eslint-disable-next-line no-unassigned-vars
  let search: InputRef | undefined;
  // eslint-disable-next-line no-unassigned-vars
  let composer: InputRef | undefined;
  return (
    <>
      <InputGroup testID="group" style={{ borderRadius: 22 }}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>Q</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          ref={search}
          testID="search"
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Search"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            testID="clear"
            size="icon-xs"
            accessibilityLabel="Clear"
            onPress={() => query.set("")}
          >
            <Text>x</Text>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea
          ref={composer}
          value={draft()}
          onChange={({ value }) => draft.set(value)}
          placeholder="Draft"
        />
      </InputGroup>
      {/* A group whose caller adds to its states: the frame takes them over the look's. */}
      <InputGroup testID="lit" hoverStyle={{ opacity: 0.75 }} focusWithinStyle={{ opacity: 0.5 }}>
        <InputGroupInput testID="lit-input" placeholder="Lit" />
      </InputGroup>
      {/* A group with a control that is off: flat on the quieter edge, dimmed with its parts. */}
      <InputGroup testID="off" disabled>
        <InputGroupInput placeholder="Off" />
      </InputGroup>
      <Button testID="find" onPress={() => search?.focus()}>
        Find
      </Button>
      <Button testID="compose" onPress={() => composer?.focus()}>
        Compose
      </Button>
      <Text>{`draft=${draft() || "—"}`}</Text>
      <Text>{`value=${query() || "—"}`}</Text>
    </>
  );
}

mount(App);
