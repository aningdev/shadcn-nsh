// Parts that name themselves for screen readers, given no words by the app: they say them in the
// app's language.
import { mount, View } from "nsh";
import type { DockAreaLayout } from "nsh/base";

import {
  Calendar,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  DockArea,
  DockTab,
  type DockTabValue,
  Progress,
  ProgressStep,
  ProgressSteps,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../../packages/ui";

const layout: DockAreaLayout = {
  center: { type: "tabs", panels: ["readme"], activeIndex: 0 },
};

mount(() => (
  <View style={{ gap: 8, padding: 12 }}>
    <Calendar defaultMonth="2026-03-01" />
    <DatePicker defaultValue="2026-03-04" cleanable>
      <DatePickerTrigger />
      <DatePickerContent />
    </DatePicker>
    <Progress value={50} style={{ width: 200 }}>
      <ProgressSteps>
        <ProgressStep state="done">One</ProgressStep>
        <ProgressStep state="current">Two</ProgressStep>
        <ProgressStep>Three</ProgressStep>
      </ProgressSteps>
    </Progress>
    <ResizablePanelGroup style={{ width: 300, height: 60 }}>
      <ResizablePanel>
        <View />
      </ResizablePanel>
      <ResizablePanel>
        <View />
      </ResizablePanel>
    </ResizablePanelGroup>
    <View style={{ width: 320, height: 120 }}>
      <DockArea
        style={{ flex: 1 }}
        defaultLayout={layout}
        renderTab={(tab: DockTabValue) => (
          <DockTab title="Readme" active={tab.active} onClose={() => {}} />
        )}
        renderPanel={() => <View />}
      />
    </View>
  </View>
));
