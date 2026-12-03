import { mount } from "nsh";

import { Input } from "../../../packages/ui";

// The two fields a variant draws: a ghost one with no fill and no edge at rest, and the default
// field with both. The look they take is asserted where it lives (`lib/looks.test.ts`); the
// rendered fills are what this page proves.
function App() {
  return (
    <>
      <Input variant="ghost" accessibilityLabel="Ghost field" />
      <Input accessibilityLabel="Plain field" />
    </>
  );
}

mount(App);
