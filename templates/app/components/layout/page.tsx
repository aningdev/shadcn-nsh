// A page of the app: its title in the header, its actions at the header's end, and its content,
// scrolled, in a readable column. Every route renders one. Which header it gets is the shell's:
// the system header on iOS and Android, the page header a desktop or the web draws, and in the
// sidebar shell the column header that is the window's title bar (`ColumnHeader`).
import { context, Scroll, View, type JSX } from "nsh";
import { t } from "nsh/i18n";

import { IconButton } from "@/components/ui/button";
import { NavPage } from "@/components/ui/nav-stack";
import { ChevronLeft } from "@/lib/ui/icons";

import { ColumnHeader } from "./column-header";

/** What the sidebar shell tells its pages: they are its detail column, with this leading item. */
export const ColumnPage = context<{ leading: () => JSX.Element } | null>(null);

/** A page's props. */
export type PageProps = {
  /** The page's title, in the header. */
  title: string;
  /** Buttons at the header's end. */
  actions?: JSX.Element;
  /** Finds the page in tests. */
  testID?: string;
  children?: JSX.Element;
};

/** A page: the header the platform and the shell call for, and the content under it. */
export function Page(props: PageProps) {
  const column = ColumnPage();
  return (
    <NavPage
      title={props.title}
      // The column header carries the actions in the sidebar shell; given here as well, they would
      // show twice there.
      headerRight={column ? undefined : props.actions}
      testID={props.testID}
      header={
        column
          ? (slot) => (
              <ColumnHeader
                column="detail"
                title={props.title}
                leading={
                  <If when={slot.pages() > 1} else={column.leading()}>
                    <IconButton
                      icon={ChevronLeft}
                      accessibilityLabel={t("ui.navStack.back")}
                      onPress={slot.back}
                    />
                  </If>
                }
                trailing={props.actions}
              />
            )
          : undefined
      }
    >
      <Scroll style={{ flex: 1 }}>
        <View
          style={{
            width: "100%",
            maxWidth: 720,
            alignSelf: "center",
            paddingHorizontal: 16,
            paddingVertical: 20,
            gap: 20,
          }}
        >
          {props.children}
        </View>
      </Scroll>
    </NavPage>
  );
}
