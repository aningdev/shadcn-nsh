// The sidebar's list of sections: one row each, the one shown highlighted, with its count.
import { Scroll, View } from "nsh";

import { Badge } from "@/components/ui/badge";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { Icon } from "@/lib/ui/icons";
import { colors, feedback } from "@/lib/ui/theme";
import { goTo, section, SECTIONS } from "@/routes";

/** The sections, as the sidebar lists them. */
export function AppSidebar() {
  return (
    <Scroll style={{ flex: 1 }}>
      <View role="list" style={{ padding: 8, gap: 2 }}>
        <Each of={SECTIONS}>
          {(item) => (
            <Item
              size="sm"
              role="button"
              accessibilityLabel={item().title()}
              accessibilityState={{ selected: section() === item().id }}
              selected={section() === item().id}
              selectable={false}
              onPress={() => goTo(item().id)}
              hoverStyle={feedback.hoverStyle()}
              focusVisibleStyle={feedback.focusRing()}
              testID={`sidebar-${item().id}`}
            >
              <Icon
                icon={item().icon}
                size={16}
                tint={section() === item().id ? colors.primary : colors.mutedForeground}
              />
              <ItemContent>
                <ItemTitle>{item().title()}</ItemTitle>
              </ItemContent>
              <If when={item().badge?.()}>
                <Badge size="sm">{item().badge?.() ?? ""}</Badge>
              </If>
            </Item>
          )}
        </Each>
      </View>
    </Scroll>
  );
}
