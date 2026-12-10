// shadcn's empty scenes with this library's parts: the empty state of a search, the `icon` variant
// over a list that has nothing in it, and a state that is the app's own art and nothing else.
import { iconSize } from "@shadcn-nsh/theme";
import { Inbox, Plus, Search } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Icon } from "@/packages/ui";
import { Button } from "@/packages/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/packages/ui/empty";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { ui } from "./stage";

function App() {
  const copied = signal("");
  return (
    <DemoPage title="Empty">
      <Text style={{ color: ui().muted }}>
        {"A centered block that says there is nothing here yet, and what to do about it."}
      </Text>

      <DemoCard>
        <DemoSection title="Icon media" axis="block">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon={Inbox} size={iconSize.lg} tint={ui().text} />
              </EmptyMedia>
              <EmptyTitle>No messages yet</EmptyTitle>
              <EmptyDescription>
                Messages you receive will show up here. Start a conversation to see one.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button icon={Plus}>New message</Button>
            </EmptyContent>
          </Empty>
        </DemoSection>

        <DemoSection title="Default media" axis="block">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="default">
                <Icon icon={Search} size={32} tint={ui().muted} />
              </EmptyMedia>
              <EmptyTitle>Nothing matched that search</EmptyTitle>
              <EmptyDescription>Try a shorter word, or clear the filters.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Button variant="secondary">Clear filters</Button>
                <Button variant="ghost">Save this search</Button>
              </View>
            </EmptyContent>
          </Empty>
        </DemoSection>

        <DemoSection title="One selection" axis="block">
          {/* The words select as one block; the media and the action stay out of the copy. */}
          <Empty onSelectionChange={({ text }) => copied.set(text)}>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon icon={Inbox} size={iconSize.lg} tint={ui().text} />
              </EmptyMedia>
              <EmptyTitle>Drag across these words</EmptyTitle>
              <EmptyDescription>
                What a copy would give is printed under the block, its plus and its button left out.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
          <Text style={{ fontSize: 12, color: ui().muted }}>
            {copied() ? `Selected: ${copied()}` : "Nothing selected yet"}
          </Text>
        </DemoSection>

        <DemoSection title="The block itself" axis="block">
          <Empty>
            <EmptyDescription>
              An empty state with nothing in it but a line: the block centers whatever it is given.
            </EmptyDescription>
          </Empty>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
