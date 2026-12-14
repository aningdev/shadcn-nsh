// The inbox: the messages, newest first; a press opens one on this stack.
import { t } from "nsh/i18n";

import { Page } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Listbox, ListboxSeparator } from "@/components/ui/listbox";
import type { NavStackState } from "@/components/ui/nav-stack";
import { MessageRow } from "@/features/inbox/message-row";
import { inbox, restoreAll } from "@/features/inbox/store";
import { Archive } from "@/lib/icons";

import type { Route } from "../index";

/** The inbox page's props: the stack a message is pushed onto. */
export type InboxPageProps = { nav: NavStackState<Route> };

/** The inbox. */
export function InboxPage(props: InboxPageProps) {
  return (
    <Page title={t("app.tab.inbox")} testID="inbox">
      <If
        when={inbox().length > 0}
        else={
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon" icon={Archive} />
              <EmptyTitle>{t("app.inbox.empty")}</EmptyTitle>
              <EmptyDescription>{t("app.inbox.emptyHint")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onPress={restoreAll}>
                {t("app.inbox.restore")}
              </Button>
            </EmptyContent>
          </Empty>
        }
      >
        <Listbox
          accessibilityLabel={t("app.tab.inbox")}
          onValueChange={(next) => {
            if (typeof next === "string") props.nav.push({ name: "message", id: Number(next) });
          }}
        >
          <Each of={inbox()} key={(message) => message.id}>
            {(message, index) => (
              <>
                <If when={index() > 0}>
                  <ListboxSeparator />
                </If>
                <MessageRow message={message()} />
              </>
            )}
          </Each>
        </Listbox>
      </If>
    </Page>
  );
}
