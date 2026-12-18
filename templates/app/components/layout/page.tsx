// A page of the app: its title in the header, its actions at the header's end, and its content,
// scrolled, in a readable column. Every route renders one. iOS and Android show their system header,
// with the frame's item (the drawer's menu button) before the title of a section's first page. A
// desktop and the web draw the column header (`ColumnHeader`), which is the window's title bar
// where the app has a window of its own. A route gives its actions as `NavPageAction` children: iOS
// shows them as its own bar buttons, and the other platforms draw them where the header is.
import { platform, Scroll, View, type JSX } from "nsh";
import { t } from "nsh/i18n";

import { IconButton } from "@/components/ui/button";
import { NavPage } from "@/components/ui/nav-stack";
import { ChevronLeft } from "@/lib/ui/icons";

import { ColumnHeader } from "./column-header";

/** The system draws the header on iOS and Android; everywhere else the page draws its own. */
const systemHeader = platform.os === "ios" || platform.os === "android";

/** A page's props. */
export type PageProps = {
  /** The page's title, in the header. */
  title: string;
  /** Finds the page in tests. */
  testID?: string;
  children?: JSX.Element;
};

/** A page: the header the platform calls for, and the content under it. */
export function Page(props: PageProps) {
  return (
    <NavPage
      title={props.title}
      testID={props.testID}
      header={
        !systemHeader
          ? (slot) => (
              <ColumnHeader
                column="detail"
                title={props.title}
                leading={
                  <If when={slot.pages() > 1} else={slot.leading()}>
                    <IconButton
                      icon={ChevronLeft}
                      accessibilityLabel={t("ui.navStack.back")}
                      onPress={slot.back}
                    />
                  </If>
                }
                trailing={slot.actions()}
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
