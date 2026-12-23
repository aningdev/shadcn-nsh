// Numbers, percentages and hours the components write themselves, for the user's locale.
import { mount, View } from "nsh";

import {
  FileInput,
  type FileInputFile,
  FileInputList,
  Progress,
  ProgressLabel,
  ProgressValue,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  SliderValue,
  Tabs,
  TabsList,
  TabsTrigger,
  TimeField,
} from "../../../packages/ui";

const FILE: FileInputFile = {
  name: "report.pdf",
  type: "application/pdf",
  size: 2.4 * 1024 * 1024,
  status: "read",
  file: null,
  uri: "",
};

function App() {
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Progress value={42}>
        <ProgressLabel>Upload</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Slider defaultValue={0.5} min={0} max={1} step={0.1} accessibilityLabel="Gain">
        <SliderValue />
      </Slider>
      <TimeField testID="own" defaultValue="15:05" accessibilityLabel="Own clock" />
      <TimeField testID="forced" hourCycle="h23" defaultValue="16:05" accessibilityLabel="Forced" />
      <FileInput defaultValue={[FILE]}>
        <FileInputList />
      </FileInput>
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Filled tab</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="b">
        <TabsList variant="line">
          <TabsTrigger value="b">Lined tab</TabsTrigger>
        </TabsList>
      </Tabs>
      <SegmentedControl defaultValue="c">
        <SegmentedControlItem value="c">Segment</SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

mount(App);
