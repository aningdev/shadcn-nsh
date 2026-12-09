import { mount, View } from "nsh";

import { Avatar, AvatarGroup } from "../../../packages/ui";

// A group of avatars, each the same size, so the picture is the group's ring and the overlap.
const side = { width: 40, height: 40 } as const;
const names = ["Ada Lovelace", "Grace Hopper", "Alan Turing"] as const;

export function mountGroup(ring?: string) {
  mount(() => (
    <View style={{ padding: 16 }}>
      <AvatarGroup>
        <Each of={names}>{(name) => <Avatar name={name()} style={side} class={ring} />}</Each>
      </AvatarGroup>
    </View>
  ));
}
