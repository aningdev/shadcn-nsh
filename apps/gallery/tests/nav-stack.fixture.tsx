import { Plus, Star } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  Button,
  createNavStack,
  NavPage,
  NavPageAction,
  NavStack,
  PageHeader,
} from "../../../packages/ui";
import type { NavPageSlot } from "../../../packages/ui/nav-stack";

/**
 * A header of the app's own, with a back button and the depth: `NavPage`'s `header` hands it the
 * page's slot, so it answers Back without the page's `onBackPress` and the stack being passed down.
 */
function CustomHeader(props: { page: NavPageSlot; title: string }) {
  const page = props.page;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 8 }}>
      <If when={page != null && page.pages() > 1}>
        <Button accessibilityLabel="Custom back" onPress={() => page?.back()}>
          Back
        </Button>
      </If>
      <Text>{props.title}</Text>
      {/* What the drawn header has before its title: the back button here, a page being below. */}
      <View testID="slot-leading">{page.leading()}</View>
      <Text testID="depth">{() => `depth ${page?.pages() ?? 0}`}</Text>
    </View>
  );
}

/** Three pages pushed one on another; each says where the stack is, and how many backs it heard. */
type Route = { id: "first" | "second" | "custom" | "third" | "live" | "actions" };

/** The live page's `PageHeader` title: empty until the page is folded. */
const folded = signal(false);

/** The actions page: the last action chosen, as the page's `onAction` heard it, and the star. */
const acted = signal("none");
const starred = signal(false);

function App() {
  const nav = createNavStack<Route>([{ id: "first" }]);
  const backs = signal(0);
  return (
    <View style={{ flex: 1 }}>
      <Text testID="routes">
        {() =>
          `routes ${nav
            .routes()
            .map((route) => route.id)
            .join(",")}`
        }
      </Text>
      <Text testID="backs">{() => `backs ${backs()}`}</Text>
      <Text testID="acted">{() => `acted ${acted()}`}</Text>
      <NavStack state={nav}>
        {(route) =>
          route.id === "first" ? (
            <NavPage testID="page-first" title="First">
              <View style={{ padding: 12 }}>
                <Button onPress={() => nav.push({ id: "second" })}>Go to second</Button>
              </View>
            </NavPage>
          ) : route.id === "second" ? (
            <NavPage testID="page-second" title="Second" onBackPress={() => backs.set(backs() + 1)}>
              <View style={{ padding: 12 }}>
                <Button onPress={() => nav.push({ id: "third" })}>Go to third</Button>
                <Button onPress={() => nav.push({ id: "custom" })}>Go to custom</Button>
                <Button onPress={() => nav.push({ id: "live" })}>Go to live</Button>
                <Button onPress={() => nav.push({ id: "actions" })}>Go to actions</Button>
              </View>
            </NavPage>
          ) : route.id === "custom" ? (
            <NavPage
              testID="page-custom"
              header={(page) => <CustomHeader page={page} title="Custom" />}
              onBackPress={() => backs.set(backs() + 1)}
            >
              <View style={{ padding: 12 }} />
            </NavPage>
          ) : route.id === "actions" ? (
            // Actions given as data, then two registered by parts: an icon button whose label
            // follows the star, and a text button with no icon; the secondary one goes in More.
            <NavPage
              testID="page-actions"
              title="Actions"
              actions={[
                { id: "add", label: "Add", icon: Plus, symbol: "plus" },
                { id: "archive-all", label: "Archive all", placement: "secondary" },
              ]}
              onAction={(id, details) => acted.set(`${id} ${details.reason}`)}
            >
              <NavPageAction
                id="star"
                icon={Star}
                symbol="star"
                onPress={() => starred.set(!starred())}
              >
                {starred() ? "Unstar" : "Star"}
              </NavPageAction>
              <NavPageAction id="edit">Edit</NavPageAction>
              <View style={{ padding: 12 }} />
            </NavPage>
          ) : route.id === "live" ? (
            <NavPage
              testID="page-live"
              header={(page) => (
                <PageHeader
                  title={() => (folded() ? "Folded" : "")}
                  above={() => page.pages() > 1}
                  back={() => page.back()}
                />
              )}
            >
              <View style={{ padding: 12 }}>
                <Button onPress={() => folded.set(true)}>Fold</Button>
              </View>
            </NavPage>
          ) : (
            <NavPage
              testID="page-third"
              title="Third"
              popOnBack={false}
              onBackPress={() => backs.set(backs() + 1)}
            >
              <View style={{ padding: 12 }}>
                <Button onPress={() => nav.pop()}>Pop by hand</Button>
              </View>
            </NavPage>
          )
        }
      </NavStack>
    </View>
  );
}

mount(App);
