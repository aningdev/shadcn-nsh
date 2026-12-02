import { mount, Text, View } from "nsh";

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ flex: 1, padding: 12 }}>
      <Empty testID="empty">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Text>+</Text>
          </EmptyMedia>
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>Create one to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm">New project</Button>
        </EmptyContent>
      </Empty>
    </View>
  );
}

mount(App);
