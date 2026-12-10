// Groups joined the way an app joins them: `buttonGroupItem(position)` with no orientation, inside
// a row and a column, and separators between the buttons of each.
import { mount, Text, View } from "nsh";

import { Button } from "../../../packages/ui";
import {
  ButtonGroup,
  buttonGroupItem,
  ButtonGroupSeparator,
} from "../../../packages/ui/button-group";

function Same(props: { id: string; orientation: "horizontal" | "vertical" }) {
  // Read inside the group, as a button's join is: the group's orientation, not a row's.
  const same = buttonGroupItem("last").class === buttonGroupItem("last", props.orientation).class;
  return <Text testID={props.id}>{same ? "same" : "different"}</Text>;
}

function App() {
  return (
    <View style={{ padding: 16, gap: 16 }}>
      <ButtonGroup>
        <Button testID="row-first" variant="outline" {...buttonGroupItem("first")}>
          Cut
        </Button>
        <ButtonGroupSeparator testID="row-sep" />
        <Button testID="row-last" variant="outline" {...buttonGroupItem("last")}>
          Paste
        </Button>
        <Same id="row-join" orientation="horizontal" />
      </ButtonGroup>
      <ButtonGroup orientation="vertical">
        <Button testID="col-first" variant="outline" {...buttonGroupItem("first")}>
          Copy the path
        </Button>
        <ButtonGroupSeparator testID="col-sep" />
        <Button testID="col-last" variant="outline" {...buttonGroupItem("last")}>
          Reveal
        </Button>
        <Same id="col-join" orientation="vertical" />
      </ButtonGroup>
    </View>
  );
}

mount(App);
