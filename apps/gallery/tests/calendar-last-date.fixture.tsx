// A calendar on the last date there is, as a bad value from a server can be.
import { mount, View } from "nsh";

import { Calendar } from "../../../packages/ui";

mount(() => (
  <View style={{ padding: 20 }}>
    <Calendar value="+262142-12-31" />
  </View>
));
