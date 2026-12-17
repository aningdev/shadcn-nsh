import { mount, Text, View } from "nsh";

import { createNavStack, NavPage, NavStack, Pressable } from "../../../packages/ui";

type Route = { id: "index" } | { id: "detail" };

function App() {
  const nav = createNavStack<Route>([{ id: "index" }]);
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
      <NavStack state={nav}>
        {(route) =>
          route.id === "index" ? (
            <NavPage testID="page-index" title="Index">
              <View style={{ padding: 12 }}>
                <Pressable
                  accessibilityLabel="Open hero"
                  onPress={() => nav.push({ id: "detail" })}
                >
                  <View
                    sharedBounds="hero"
                    testID="hero-card"
                    style={{ width: 120, height: 48, backgroundColor: "#4682b4" }}
                  >
                    <Text>Card</Text>
                  </View>
                </Pressable>
              </View>
            </NavPage>
          ) : (
            <NavPage testID="page-detail" title="Detail" ios={{ zoomTransition: "hero" }}>
              <View style={{ padding: 12 }}>
                <View
                  sharedBounds="hero"
                  testID="hero-detail"
                  style={{ width: 240, height: 120, backgroundColor: "#4682b4" }}
                >
                  <Text>Hero</Text>
                </View>
              </View>
            </NavPage>
          )
        }
      </NavStack>
    </View>
  );
}

mount(App);
