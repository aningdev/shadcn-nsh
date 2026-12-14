// A message in a list: who sent it, its subject, the start of its text, when it came and whether
// it is unread. Built from the `Item` parts, the way a shadcn/ui app builds a row.
import { Text, View } from "nsh";

import { Avatar } from "@/components/ui/avatar";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { colors, feedback, font } from "@/lib/ui/theme";

import type { Message } from "./data";

/** A message row's props: the message, whether it is the one shown beside the list, the press. */
export type MessageRowProps = {
  message: Message;
  /** The message open beside the list, where the window has room for both. */
  selected?: boolean;
  onPress: () => void;
};

/** A message in a list, pressed to open it. */
export function MessageRow(props: MessageRowProps) {
  return (
    <Item
      role="button"
      accessibilityLabel={`${props.message.from}, ${props.message.subject}`}
      accessibilityState={{ selected: !!props.selected }}
      selected={props.selected}
      selectable={false}
      onPress={props.onPress}
      hoverStyle={feedback.hoverStyle()}
      focusVisibleStyle={feedback.focusRing()}
      testID={`message-${props.message.id}`}
    >
      <ItemMedia>
        <Avatar name={props.message.from} accessibilityLabel="" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{props.message.subject}</ItemTitle>
        <ItemDescription>{`${props.message.from} · ${props.message.body}`}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <View style={{ alignItems: "flex-end", gap: 6 }}>
          <Text
            style={{
              fontSize: font.size("detail"),
              fontVariant: ["tabular-nums"],
              color: colors.mutedForeground,
            }}
          >
            {props.message.time}
          </Text>
          <If when={props.message.unread}>
            <View
              style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }}
            />
          </If>
        </View>
      </ItemActions>
    </Item>
  );
}
