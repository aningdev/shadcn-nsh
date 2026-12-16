// Every component with a `size` axis at its three sizes, so a test can read that `lg` is the step
// above `default` while `sm` and `default` keep their old geometry.
import { mount, View } from "nsh";

import {
  Badge,
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockTitle,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
  Pagination,
  Rating,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../packages/ui";
import { SystemSegmentedControl } from "../../../packages/ui/system-segmented-control";
import { SystemSwitch } from "../../../packages/ui/system-switch";

type Size = "sm" | "default" | "lg";

const SIZES: readonly Size[] = ["sm", "default", "lg"];

function badge(size: Size) {
  return (
    <Badge testID={`badge-${size}`} size={size} tone="info">
      Badge
    </Badge>
  );
}

function rating(size: Size) {
  return (
    <Rating
      testID={`rating-${size}`}
      accessibilityLabel={`Rating ${size}`}
      defaultValue={3}
      size={size}
    />
  );
}

function code(size: Size) {
  return (
    <CodeBlock testID={`code-${size}`} size={size}>
      <CodeBlockHeader>
        <CodeBlockTitle>Title</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>const a = 1;</CodeBlockContent>
    </CodeBlock>
  );
}

function item(size: Size) {
  return (
    <Item testID={`item-${size}`} size={size}>
      <ItemContent>
        <ItemTitle>Title</ItemTitle>
        <ItemDescription>Description</ItemDescription>
      </ItemContent>
    </Item>
  );
}

function segmented(size: Size) {
  return (
    <SegmentedControl
      testID={`seg-${size}`}
      accessibilityLabel={`Segmented ${size}`}
      defaultValue="a"
      size={size}
    >
      <SegmentedControlItem value="a">A</SegmentedControlItem>
      <SegmentedControlItem value="b">B</SegmentedControlItem>
    </SegmentedControl>
  );
}

function systemSegmented(size: Size) {
  return (
    <SystemSegmentedControl
      testID={`sys-seg-${size}`}
      items={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
      defaultValue="a"
      accessibilityLabel={`System segmented ${size}`}
      size={size}
    />
  );
}

function toggle(size: Size) {
  return (
    <Switch
      testID={`switch-${size}`}
      accessibilityLabel={`Switch ${size}`}
      checked={false}
      size={size}
    />
  );
}

function systemToggle(size: Size) {
  return (
    <SystemSwitch
      testID={`sys-switch-${size}`}
      accessibilityLabel={`System switch ${size}`}
      checked={false}
      size={size}
    />
  );
}

function pagination(size: Size) {
  return (
    <Pagination
      testID={`page-${size}`}
      size={size}
      page={2}
      totalPages={5}
      accessibilityLabel={`Pages ${size}`}
      previousAccessibilityLabel="Previous"
      nextAccessibilityLabel="Next"
    />
  );
}

function tabs(size: Size) {
  return (
    <Tabs value="a">
      <TabsList size={size}>
        <TabsTrigger value="a" testID={`tabs-${size}`}>
          A
        </TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      {SIZES.map(badge)}
      {SIZES.map(rating)}
      {SIZES.map(code)}
      {SIZES.map(item)}
      {SIZES.map(segmented)}
      {SIZES.map(systemSegmented)}
      {SIZES.map(toggle)}
      {SIZES.map(systemToggle)}
      {SIZES.map(pagination)}
      {SIZES.map(tabs)}
    </View>
  );
}

mount(App);
