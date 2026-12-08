import { mount, signal, Text, View } from "nsh";

import { Roll } from "../../../packages/ui";
import { Button } from "../../../packages/ui/button";
import { Input } from "../../../packages/ui/input";
import { OtpInput } from "../../../packages/ui/otp-input";

// The motion an input takes: a rejected field shakes, a figure rolls, and less motion plays neither.
// The shake's transform is not readable from a frame (it can start and end inside the press step),
// so the gallery proves the rejection reaches the field; `createRejectShake` counts its plays where
// it lives (`lib/motion.test.ts`).
function App() {
  const reject = signal(0);
  const amount = signal(10);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Input testID="field" reject={reject()} />
      <OtpInput testID="code" maxLength={4} reject={reject()} />
      <Roll value={amount()}>{`${amount()} €`}</Roll>
      <Button testID="reject" onPress={() => reject.update((n) => n + 1)}>
        Reject
      </Button>
      <Button testID="grow" onPress={() => amount.update((n) => n + 10)}>
        Grow
      </Button>
      <Text>{`reject=${reject()} amount=${amount()}`}</Text>
    </View>
  );
}

mount(App);
