// The home page: a greeting, the unread count with a way to the inbox, and the starred messages.
import { t } from "nsh/i18n";

import { Page } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ItemGroup } from "@/components/ui/item";
import type { NavStackState } from "@/components/ui/nav-stack";
import { MessageRow } from "@/features/inbox/message-row";
import { starred, unreadCount } from "@/features/inbox/store";
import { Inbox } from "@/lib/icons";

import { goTo, type Route } from "./index";

/** The home page's props: the stack it is on, which a starred message is pushed onto. */
export type HomePageProps = { nav: NavStackState<Route> };

/** The home page. */
export function HomePage(props: HomePageProps) {
  return (
    <Page title={t("app.tab.home")} testID="home">
      <Card>
        <CardHeader>
          <CardTitle>{t("app.home.greeting")}</CardTitle>
          <CardDescription>{t("app.home.lead")}</CardDescription>
        </CardHeader>
        <CardContent>
          <CardDescription>{t("app.home.unread", { count: unreadCount() })}</CardDescription>
        </CardContent>
        <CardFooter>
          <Button icon={Inbox} onPress={() => goTo("inbox")}>
            {t("app.home.openInbox")}
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("app.home.starred")}</CardTitle>
          <If when={starred().length === 0}>
            <CardDescription>{t("app.home.nothingStarred")}</CardDescription>
          </If>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            <Each of={starred()} key={(message) => message.id}>
              {(message) => (
                <MessageRow
                  message={message()}
                  onPress={() => props.nav.push({ name: "message", id: message().id })}
                />
              )}
            </Each>
          </ItemGroup>
        </CardContent>
      </Card>
    </Page>
  );
}
