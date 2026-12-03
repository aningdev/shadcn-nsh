/**
 * Right to left: the same views twice, one panel drawn left to right and one right to left, so a
 * test can read where each part lands in either direction. A side that belongs to the reading
 * direction (`paddingStart`, `marginStart`, an icon before its label, the first crumb) moves with
 * it.
 */
import { mount, View } from "nsh";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "../../../packages/ui";
import { Button } from "../../../packages/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "../../../packages/ui/input-group";
import { Search } from "../../../packages/ui/lib/icons";

/** One panel's views in a direction: `prefix` names them, `<prefix>-row`, `<prefix>-lead`, ... */
function Panel(props: { dir: "ltr" | "rtl"; prefix: string }) {
  return (
    <View
      testID={`${props.prefix}-panel`}
      style={{ direction: props.dir, width: 320, padding: 10, gap: 12 }}
    >
      {/* The row's own insets are logical: the start is the left in one direction, the right in the other. */}
      <View
        testID={`${props.prefix}-row`}
        style={{ flexDirection: "row", paddingStart: 20, paddingEnd: 4, gap: 10 }}
      >
        <View testID={`${props.prefix}-lead`} style={{ width: 30, height: 20, marginStart: 6 }} />
        <View testID={`${props.prefix}-trail`} style={{ width: 30, height: 20 }} />
      </View>
      {/* An icon before its label: written first, drawn where the direction starts. */}
      <Button
        testID={`${props.prefix}-button`}
        icon={Search}
        style={{ alignSelf: "flex-start" }}
      >{`${props.prefix}-search`}</Button>
      {/* A group's addons are written before and after the control; the direction puts them. */}
      <InputGroup testID={`${props.prefix}-group`} style={{ direction: props.dir }}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>{`${props.prefix}-lead-addon`}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput testID={`${props.prefix}-input`} placeholder="Search" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>{`${props.prefix}-tail-addon`}</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      {/* The crumbs read from the start: the first one written is the first one read. */}
      <Breadcrumb>
        <BreadcrumbList testID={`${props.prefix}-crumbs`}>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" openWith="app" onOpen={() => {}}>
              {`${props.prefix}-home`}
            </BreadcrumbLink>
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="/files" openWith="app" onOpen={() => {}}>
              {`${props.prefix}-files`}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </View>
  );
}

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Panel dir="ltr" prefix="ltr" />
      <Panel dir="rtl" prefix="rtl" />
    </View>
  );
}

mount(App);
