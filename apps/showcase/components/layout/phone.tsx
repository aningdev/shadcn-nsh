import { ChevronRight } from "lucide";
import { Scroll, Text, untracked, View } from "nsh";

import { NavPage, NavStack } from "@/components/ui/nav-stack";
import { Pressable } from "@/components/ui/pressable";
import { Icon } from "@/lib/ui/icons";
import { colors, rounded, resolveSurface, shape, surfaceBorderWidth } from "@/lib/ui/theme";

import { found, nav, query, selected, wasDesktop } from "../../lib/navigation";
import { type DemoEntry } from "../lazy";
import { SettingsMenu } from "./settings-menu";

/** A demo row of the phone's index: its icon, its name, one line of what it shows. */
function IndexRow(props: { demo: DemoEntry; first: boolean }) {
  return (
    <Pressable
      accessibilityLabel={props.demo.name}
      onPress={() => nav.push({ name: "demo", demo: props.demo })}
    >
      <View
        style={{
          minHeight: 60,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingHorizontal: 16,
        }}
      >
        <If when={!props.first}>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 60,
              right: 0,
              height: 1,
              backgroundColor: colors.line,
            }}
          />
        </If>
        <View
          style={{
            width: 30,
            height: 30,
            alignItems: "center",
            justifyContent: "center",
            ...rounded(shape.control),
            backgroundColor: colors.muted,
          }}
        >
          <Icon icon={props.demo.icon} size={15} tint={colors.mutedForeground} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "500", color: colors.foreground }}>
            {props.demo.name}
          </Text>
          <Text style={{ numberOfLines: 1, fontSize: 13, color: colors.mutedForeground }}>
            {props.demo.detail}
          </Text>
        </View>
        <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

/** The phone's index: the demos by group, a card of rows per group. */
function Index() {
  const card = () => resolveSurface({ role: "card" }).style;
  const cardEdge = () => {
    const color = card().borderColor;
    return typeof color === "string" ? color : undefined;
  };
  return (
    <NavPage title="Showcase" headerRight={<SettingsMenu bar />}>
      <Scroll
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, backgroundColor: colors.background }}
      >
        <View style={{ paddingTop: 12, paddingBottom: 40, gap: 24 }}>
          <Each of={found()}>
            {(group) => (
              <View style={{ gap: 8 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "baseline", paddingHorizontal: 20 }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: "600",
                      color: colors.mutedForeground,
                      letterSpacing: 0.3,
                    }}
                  >
                    {group().title.toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.mutedForeground,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {group().demos.length}
                  </Text>
                </View>
                <View
                  style={{
                    marginHorizontal: 16,
                    ...card(),
                    borderWidth: surfaceBorderWidth(cardEdge()),
                    borderColor: cardEdge() ?? colors.border,
                    overflow: "hidden",
                    ...rounded(shape.container),
                  }}
                >
                  <Each of={group().demos}>
                    {(demo, i) => <IndexRow demo={demo()} first={i() === 0} />}
                  </Each>
                </View>
              </View>
            )}
          </Each>
          <If when={found().length === 0}>
            <Text style={{ paddingHorizontal: 20, fontSize: 13, color: colors.mutedForeground }}>
              {`No demo matches “${query().trim()}”`}
            </Text>
          </If>
        </View>
      </Scroll>
    </NavPage>
  );
}

/** A demo pushed on the phone's stack: its name on the header, its screen below. */
function DemoScreen(props: { demo: DemoEntry }) {
  const Screen = props.demo.screen;
  return (
    <NavPage title={props.demo.name}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Screen />
      </View>
    </NavPage>
  );
}

/** The phone layout: the index, demos pushed over it. */
export function Phone() {
  // Back from the desktop layout: the demo it showed stays open.
  if (untracked(wasDesktop)) {
    nav.setRoutes([untracked(nav.routes)[0], { name: "demo", demo: untracked(selected) }]);
    wasDesktop.set(false);
  }
  return (
    <NavStack state={nav} style={{ flex: 1 }}>
      {(route) => (route.name === "home" ? <Index /> : <DemoScreen demo={route.demo} />)}
    </NavStack>
  );
}
