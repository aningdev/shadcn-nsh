// The page each route shows. The shells call this for every page of every stack, so a new route
// needs a case here and nothing else.
import type { JSX } from "nsh";

import type { NavStackState } from "@/components/ui/nav-stack";

import { HomePage } from "./home";
import { InboxPage } from "./inbox/inbox";
import { MessagePage } from "./inbox/message";
import type { Route } from "./index";
import { SettingsPage } from "./settings";

/** The page of `route`, in the stack `nav`. */
export function routePage(route: Route, nav: NavStackState<Route>): JSX.Element {
  switch (route.name) {
    case "home":
      return <HomePage nav={nav} />;
    case "inbox":
      return <InboxPage nav={nav} />;
    case "message":
      return <MessagePage id={route.id} nav={nav} />;
    case "settings":
      return <SettingsPage />;
  }
}
