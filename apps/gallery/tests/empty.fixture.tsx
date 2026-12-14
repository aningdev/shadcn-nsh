import { Plus, Search } from "lucide";
import { mount, View } from "nsh";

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
    <View style={{ flex: 1, padding: 12, gap: 12 }}>
      <Empty testID="empty">
        <EmptyHeader>
          <EmptyMedia testID="box" variant="icon" icon={Plus} />
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>Create one to get started.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm">New project</Button>
        </EmptyContent>
      </Empty>
      <Empty testID="search-empty">
        <EmptyHeader>
          <EmptyMedia testID="art" icon={Search} />
          <EmptyTitle>Nothing matched</EmptyTitle>
          <EmptyDescription>Try a shorter word.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </View>
  );
}

mount(App);
