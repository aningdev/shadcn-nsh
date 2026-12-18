// A message: who sent it and its text, with a star and an archive button in the header. Opening it
// marks it read; archiving it goes back to the list.
import { Text, View } from "nsh";
import { t } from "nsh/i18n";

import { Page } from "@/components/layout/page";
import { Avatar } from "@/components/ui/avatar";
import { NavPageAction, type NavStackState } from "@/components/ui/nav-stack";
import { archive, markRead, messageOf, toggleStar } from "@/features/inbox/store";
import { Archive, Star } from "@/lib/icons";
import { colors, font } from "@/lib/ui/theme";

import type { Route } from "../index";

/** The message page's props: which message, and the stack it is on. */
export type MessagePageProps = { id: number; nav: NavStackState<Route> };

/** A message. */
export function MessagePage(props: MessagePageProps) {
  markRead(props.id);
  const message = () => messageOf(props.id);
  return (
    <Page title={message()?.subject ?? ""} testID="message">
      <NavPageAction
        id="star"
        icon={Star}
        symbol={message()?.starred ? "star.fill" : "star"}
        onPress={() => toggleStar(props.id)}
      >
        {message()?.starred ? t("app.message.unstar") : t("app.message.star")}
      </NavPageAction>
      <NavPageAction
        id="archive"
        icon={Archive}
        symbol="archivebox"
        onPress={() => {
          archive(props.id);
          props.nav.pop();
        }}
      >
        {t("app.message.archive")}
      </NavPageAction>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Avatar name={message()?.from ?? ""} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={{
              fontSize: font.size("label"),
              fontWeight: font.weight("title"),
              color: colors.foreground,
            }}
          >
            {t("app.message.from", { name: message()?.from ?? "" })}
          </Text>
          <Text style={{ fontSize: font.size("detail"), color: colors.mutedForeground }}>
            {message()?.time ?? ""}
          </Text>
        </View>
      </View>
      <Text style={{ fontSize: font.size("body"), lineHeight: 22, color: colors.foreground }}>
        {message()?.body ?? ""}
      </Text>
    </Page>
  );
}
