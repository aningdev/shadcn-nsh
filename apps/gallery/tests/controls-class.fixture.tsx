// The controls family's look is classes, so the app's own `class` (and its state variants)
// restyles it where it is used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  Kbd,
  Label,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarItem,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      {/* A key's cap: the look's fill, the app's class over it, `style` over both. */}
      <Kbd testID="kbd">K</Kbd>
      <Kbd testID="kbd-over" class="bg-destructive">
        K over
      </Kbd>
      <Kbd testID="kbd-styled" class="bg-destructive" style={{ backgroundColor: colors.accent }}>
        K styled
      </Kbd>
      <Kbd testID="kbd-styled-ref" style={{ backgroundColor: colors.accent }}>
        K ref
      </Kbd>
      {/* Ink: a label and a link take the app's text class. */}
      <Label testID="label">Note</Label>
      <Label testID="label-over" class="text-destructive">
        Tint
      </Label>
      <Breadcrumb testID="crumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink testID="crumb-link">Here</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink testID="crumb-link-over" class="text-destructive">
              There
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {/* A toggle's state: the app's `aria-pressed:` fill wins while pressed, and only then. */}
      <Toggle testID="toggle">Off</Toggle>
      <Toggle testID="toggle-over" class="bg-destructive">
        Off over
      </Toggle>
      <Toggle testID="toggle-on">On</Toggle>
      <Toggle testID="toggle-on-over" pressed class="aria-pressed:bg-destructive">
        On over
      </Toggle>
      <Toggle testID="toggle-idle-over" class="aria-pressed:bg-destructive">
        Idle over
      </Toggle>
      <Toggle
        testID="toggle-styled"
        class="bg-destructive"
        style={{ backgroundColor: colors.accent }}
      >
        Styled
      </Toggle>
      <Toggle testID="toggle-styled-ref" style={{ backgroundColor: colors.accent }}>
        Styled ref
      </Toggle>
      {/* A track (a toolbar's, a toggle group's): the app's class restyles its fill. */}
      <Toolbar testID="bar" accessibilityLabel="Bar">
        <ToolbarItem>
          <Toggle>Bar one</Toggle>
        </ToolbarItem>
      </Toolbar>
      <Toolbar testID="bar-over" accessibilityLabel="Bar over" class="bg-destructive">
        <ToolbarItem>
          <Toggle>Bar two</Toggle>
        </ToolbarItem>
      </Toolbar>
      <ToggleGroup testID="group">
        <Toggle>One</Toggle>
      </ToggleGroup>
      <ToggleGroup testID="group-over" class="bg-destructive">
        <Toggle>Two</Toggle>
      </ToggleGroup>
    </View>
  );
}

mount(App);
