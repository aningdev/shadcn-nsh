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
import { Listbox } from "@/components/ui/listbox";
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
          <Listbox
            accessibilityLabel={t("app.home.starred")}
            onValueChange={(next) => {
              if (typeof next === "string") props.nav.push({ name: "message", id: Number(next) });
            }}
          >
            <Each of={starred()} key={(message) => message.id}>
              {(message) => <MessageRow message={message()} />}
            </Each>
          </Listbox>
        </CardContent>
      </Card>
    </Page>
  );
}
