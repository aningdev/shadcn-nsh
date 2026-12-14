// The panes family's look is classes: an app's `class` restyles a part where it is used, a state
// variant of the app's says nothing until that state holds, and `style` wins over every class.
import { colors } from "@shadcn-nsh/theme";
import { createAnimatedValue, mount, Scroll, Text, View } from "nsh";

import { CollapsingHeader, CollapsingHeaderTitle } from "../../../packages/ui/collapsing-header";
import { PageHeader } from "../../../packages/ui/nav-stack";
import { Toast, ToastTitle } from "../../../packages/ui/toast";

const empty = () => false;

/** A collapsing header owns its scroll value; one per header. */
function Collapsing(props: { testID: string; title: string; class?: string; style?: object }) {
  const scroll = createAnimatedValue(0);
  return (
    <View style={{ height: 80 }}>
      <Scroll scrollValue={scroll} style={{ flex: 1 }}>
        <CollapsingHeader
          testID={props.testID}
          class={props.class}
          style={props.style}
          scroll={scroll}
          expandedHeight={80}
          collapsedHeight={40}
        >
          <CollapsingHeaderTitle>{props.title}</CollapsingHeaderTitle>
        </CollapsingHeader>
        <View style={{ height: 200 }} />
      </Scroll>
    </View>
  );
}

function App() {
  return (
    <View style={{ flex: 1, padding: 12, gap: 8 }}>
      <View testID="fill-ref" class="bg-destructive" style={{ height: 2 }} />
      <Text testID="ink-ref" class="text-destructive">
        Ink reference
      </Text>

      <PageHeader title="Plain header" above={empty} />
      <PageHeader title="Ink header" above={empty} class="text-destructive" />

      <Toast testID="toast-plain">
        <ToastTitle>Plain toast</ToastTitle>
      </Toast>
      <Toast testID="toast-over" class="bg-destructive">
        <ToastTitle>Over toast</ToastTitle>
      </Toast>
      <Toast
        testID="toast-styled"
        class="bg-destructive"
        style={{ backgroundColor: colors.accent }}
      >
        <ToastTitle>Styled toast</ToastTitle>
      </Toast>
      <Toast testID="toast-styled-ref" style={{ backgroundColor: colors.accent }}>
        <ToastTitle>Styled toast reference</ToastTitle>
      </Toast>
      <Toast testID="toast-ink" class="text-destructive">
        <ToastTitle>Ink toast</ToastTitle>
      </Toast>
      <Toast testID="toast-state" class="disabled:bg-destructive">
        <ToastTitle>State toast</ToastTitle>
      </Toast>

      <Collapsing testID="header" title="Plain collapsing" />
      <Collapsing testID="header-over" title="Over collapsing" class="bg-destructive" />
    </View>
  );
}

mount(App);
