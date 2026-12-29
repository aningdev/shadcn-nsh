// A DataTable's frame across an appearance or a theme switch, with no classes of the app's own.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { shadcn } from "../../../packages/theme/themes/shadcn/index";
import { Button, DataTable } from "../../../packages/ui";

selectTheme(shadcn);

const columns = [{ key: "name", title: "Name", width: 160 }];
const rows = [{ name: "Row 0" }, { name: "Row 1" }, { name: "Row 2" }];

mount(() => (
  <View class="flex-1">
    <Button onPress={() => selectTheme(apple)}>Apple</Button>
    <DataTable testID="table" class="flex-1" columns={columns} data={rows} />
    <View testID="card" class="bg-card" style={{ height: 8 }} />
  </View>
));
