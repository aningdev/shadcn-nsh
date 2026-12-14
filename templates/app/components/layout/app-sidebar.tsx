// The sidebar's list of sections: one row each, the one shown chosen, with its count.
import { Scroll } from "nsh";

import { Badge } from "@/components/ui/badge";
import { ItemContent, ItemTitle } from "@/components/ui/item";
import { Listbox, ListboxItem } from "@/components/ui/listbox";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";
import { goTo, section, SECTIONS, type SectionId } from "@/routes";

/** The sections, as the sidebar lists them. */
export function AppSidebar() {
  return (
    <Scroll style={{ flex: 1 }}>
      <Listbox
        activation="automatic"
        value={section()}
        onValueChange={(next) => {
          if (typeof next === "string") goTo(next as SectionId);
        }}
        style={{ padding: 8, gap: 2 }}
      >
        <Each of={SECTIONS}>
          {(item) => (
            <ListboxItem
              value={item().id}
              textValue={item().title()}
              accessibilityLabel={item().title()}
              size="sm"
              testID={`sidebar-${item().id}`}
            >
              <Icon icon={item().icon} size={16} tint={colors.mutedForeground} />
              <ItemContent>
                <ItemTitle>{item().title()}</ItemTitle>
              </ItemContent>
              <If when={item().badge?.()}>
                <Badge size="sm">{item().badge?.() ?? ""}</Badge>
              </If>
            </ListboxItem>
          )}
        </Each>
      </Listbox>
    </Scroll>
  );
}
