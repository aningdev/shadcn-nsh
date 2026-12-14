// A message in a list: who sent it, its subject, the start of its text, when it came and whether
// it is unread. A row of a `Listbox`, built from the `Item` parts, the way a shadcn/ui app
// builds a row.
import { Text, View } from "nsh";

import { Avatar } from "@/components/ui/avatar";
import {
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { ListboxItem } from "@/components/ui/listbox";
import { colors, font } from "@/lib/ui/theme";

import type { Message } from "./data";

/** A message row's props: the message. */
export type MessageRowProps = {
  message: Message;
};

/** A message in a list, chosen to open it; the list reports the choice. */
export function MessageRow(props: MessageRowProps) {
  return (
    <ListboxItem
      value={String(props.message.id)}
      textValue={`${props.message.from}, ${props.message.subject}`}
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
    </ListboxItem>
  );
}
