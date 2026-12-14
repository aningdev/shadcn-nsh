// The header over a split column on a desktop and the web. On macOS, Windows and Linux the window's
// own title bar is hidden (`nsh.json` `window.titleBar`), so the column headers are the title bar:
// each is a `TitleBar` row — it drags the window and clears the system's buttons where it overlaps
// them — holding the column's `SplitViewHeader`. On the web, which has the browser's window, it is
// the `SplitViewHeader` alone. iOS and Android show their system headers and never draw this.
import type { JSX } from "nsh";
import { isAvailable as ownWindow } from "nsh/desktop";

import { SplitViewHeader, type SplitViewColumn } from "@/components/ui/split-view";
import { TitleBar } from "@/components/ui/title-bar";

/** A column header's props: which column, its title, and the items either side of it. */
export type ColumnHeaderProps = {
  column: SplitViewColumn;
  title?: string;
  leading?: JSX.Element;
  trailing?: JSX.Element;
};

/** The header over a split column: the window's title bar where the app has a window of its own. */
export function ColumnHeader(props: ColumnHeaderProps) {
  const header = () => (
    <SplitViewHeader
      column={props.column}
      title={props.title}
      leading={props.leading}
      trailing={props.trailing}
      style={{ flex: 1 }}
    />
  );
  return (
    <If when={ownWindow} else={header()}>
      <TitleBar
        style={{ backgroundColor: "transparent", borderBottomWidth: 0 }}
        contentStyle={{ paddingHorizontal: 0, alignItems: "stretch" }}
      >
        {header()}
      </TitleBar>
    </If>
  );
}
