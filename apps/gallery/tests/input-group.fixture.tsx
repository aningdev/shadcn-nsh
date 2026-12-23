import { mount, signal, Text, type InputRef } from "nsh";

import {
  Button,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "../../../packages/ui";

function App() {
  const query = signal("");
  const draft = signal("");
  const composing = signal("");
  const locked = signal("Ada");
  // The app's own refs on the controls: a shortcut or a request focuses them from code.
  // eslint-disable-next-line no-unassigned-vars
  let search: InputRef | undefined;
  // eslint-disable-next-line no-unassigned-vars
  let composer: InputRef | undefined;
  // eslint-disable-next-line no-unassigned-vars
  let lockedField: InputRef | undefined;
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
          onValueChange={(value) => query.set(value)}
          onCompositionChange={(event) => composing.set(event.text)}
          placeholder="Search"
        />
        <InputGroupAddon align="inline-end">
          <InputClear testID="clear" />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea
          ref={composer}
          value={draft()}
          onValueChange={(value) => draft.set(value)}
          placeholder="Draft"
        />
      </InputGroup>
      {/* Addons over and under the control: each stands clear of its text. */}
      <InputGroup>
        <InputGroupAddon testID="over" align="block-start">
          <InputGroupText testID="over-text">To</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea testID="between" placeholder="Between" />
        <InputGroupAddon testID="under" align="block-end">
          <InputGroupText testID="under-text">Send</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      {/* A group whose caller adds to its states: the frame takes them over the look's. */}
      <InputGroup testID="lit" hoverStyle={{ opacity: 0.75 }} focusWithinStyle={{ opacity: 0.5 }}>
        <InputGroupInput testID="lit-input" placeholder="Lit" />
      </InputGroup>
      {/* A group with a control that is off: flat on the quieter edge, dimmed with its parts. */}
      <InputGroup testID="off" disabled>
        <InputGroupInput placeholder="Off" />
      </InputGroup>
      {/* A read-only field keeps its text: no clear part, and Escape leaves it alone. */}
      <InputGroup testID="readonly">
        <InputGroupInput
          ref={lockedField}
          testID="readonly-input"
          readOnly
          value={locked()}
          onValueChange={(value) => locked.set(value)}
        />
        <InputGroupAddon align="inline-end">
          <InputClear testID="readonly-clear" />
        </InputGroupAddon>
      </InputGroup>
      {/* A disabled field with text hides its clear part as well. */}
      <InputGroup testID="disabled-filled" disabled>
        <InputGroupInput testID="disabled-input" defaultValue="Ada" />
        <InputGroupAddon align="inline-end">
          <InputClear testID="disabled-clear" />
        </InputGroupAddon>
      </InputGroup>
      <Text>{`composing=${composing()}`}</Text>
      <Button testID="find" onPress={() => search?.focus()}>
        Find
      </Button>
      <Button testID="compose" onPress={() => composer?.focus()}>
        Compose
      </Button>
      <Button testID="focus-locked" onPress={() => lockedField?.focus()}>
        Focus locked
      </Button>
      <Text>{`draft=${draft() || "—"}`}</Text>
      <Text>{`value=${query() || "—"}`}</Text>
      <Text>{`locked=${locked()}`}</Text>
    </>
  );
}

mount(App);
