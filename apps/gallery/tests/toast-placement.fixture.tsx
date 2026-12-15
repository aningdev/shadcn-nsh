import { mount, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { createToaster, Toaster, toast } from "../../../packages/ui/toast";

const top = createToaster({ side: "start" });
const TopToaster = top.toaster;

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button
        onPress={() => {
          toast("Bottom", { testID: "bottom", duration: Infinity });
        }}
      >
        Bottom
      </Button>
      <Button
        onPress={() => {
          top.toast("Top", { testID: "top", duration: Infinity });
        }}
      >
        Top
      </Button>
      <Toaster />
      <TopToaster />
    </View>
  );
}

mount(App);
