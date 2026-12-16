import { mount, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { Slider } from "../../../packages/ui/slider";
import {
  SwipeAction,
  SwipeActions,
  SwipeActionsTrailing,
} from "../../../packages/ui/swipe-actions";
import { toast, Toaster } from "../../../packages/ui/toast";

function App() {
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Slider
        testID="slider"
        style={{ width: 200 }}
        min={0}
        max={10}
        step={1}
        defaultValue={5}
        accessibilityLabel="Level"
      />
      <View style={{ width: 320 }}>
        <SwipeActions testID="swipe-row" accessibilityLabel="Row">
          <SwipeActionsTrailing>
            <SwipeAction tone="destructive" onPress={() => {}}>
              Delete
            </SwipeAction>
          </SwipeActionsTrailing>
          <View style={{ height: 48 }}>
            <Text>Swipe row</Text>
          </View>
        </SwipeActions>
      </View>
      <Button testID="toast-success" onPress={() => toast.success("Saved")}>
        Success
      </Button>
      <Button testID="toast-error" onPress={() => toast.error("Failed")}>
        Error
      </Button>
      <Toaster duration={Infinity} />
    </View>
  );
}

mount(App);
