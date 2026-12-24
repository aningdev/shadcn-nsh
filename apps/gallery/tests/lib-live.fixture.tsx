import { colors, press, selectTheme } from "@shadcn-nsh/theme";
import { Check, ChevronDown } from "lucide";
import { effect, mount, reduceMotion, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Menu as NativeMenu } from "nsh/desktop";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Icon,
  ItemContent,
  ItemTitle,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Menubar,
  Progress,
  ProgressLabel,
  ProgressValue,
  ProgressiveBlur,
  Toast,
  ToastClose,
  ToastTitle,
} from "../../../packages/ui";
import { Listbox, ListboxItem, ListboxSeparator } from "../../../packages/ui/listbox";
import { SurfaceFrame, surfaceFrameProps } from "./surface-frame";

/** A child that owns its state, so a rebuilt child loses the count. */
function Counter(props: { label: string }) {
  const count = signal(0);
  return (
    <BaseButton onPress={() => count.set(count() + 1)}>
      <Text>{`${props.label}:${count()}`}</Text>
    </BaseButton>
  );
}

function App() {
  const edge = signal<"top" | "bottom">("top");
  const size = signal(16);
  effect(() => {
    NativeMenu.setApplicationMenu([
      {
        label: "Bar",
        submenu: [
          { label: "Bar one", onSelect: () => {} },
          { type: "separator" },
          { label: "Bar two", onSelect: () => {} },
        ],
      },
    ]);
  });

  return (
    <View style={{ gap: 6 }}>
      <Text testID="stretch">{() => `stretch:${press.stretch}|${press.follow}`}</Text>
      <Text testID="owns">
        {() => `owns:${!reduceMotion() && (press.stretch !== 0 || press.follow !== 0)}`}
      </Text>

      <View testID="icon-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={ChevronDown} size={size()} tint={colors.foreground} />
      </View>
      <View testID="mark-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={Check} size={size()} tint={colors.foreground} />
      </View>

      <View testID="blur-area" style={{ position: "relative", height: 200, width: 200 }}>
        <ProgressiveBlur testID="blur" edge={edge()} />
      </View>

      <Listbox accessibilityLabel="Rows">
        <ListboxItem value="a">
          <ItemContent>
            <ItemTitle>A</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxSeparator testID="separator" />
        <ListboxItem value="b">
          <ItemContent>
            <ItemTitle>B</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </Listbox>

      <SurfaceFrame {...surfaceFrameProps({ layer: "toast" })} testID="surface">
        <Counter label="surface" />
      </SurfaceFrame>

      <Progress testID="live-progress" value={40} indeterminate style={{ width: 200 }}>
        <ProgressLabel>Live label</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Menu>
        <MenuTrigger>Live menu</MenuTrigger>
        <MenuContent>
          <MenuItem>Live item</MenuItem>
          <MenuSeparator testID="live-menu-separator" />
          <BaseButton onPress={() => selectTheme(shadcn)}>
            <Text>Menu Shadcn</Text>
          </BaseButton>
        </MenuContent>
      </Menu>
      <Menubar testID="live-menubar" />
      <Toast testID="live-toast" type="success">
        <ToastTitle>Live toast</ToastTitle>
        <ToastClose onPress={() => {}} />
      </Toast>

      <BaseButton onPress={() => edge.set(edge() === "top" ? "bottom" : "top")}>
        <Text>Flip edge</Text>
      </BaseButton>
      <BaseButton onPress={() => size.set(size() === 16 ? 32 : 16)}>
        <Text>Flip size</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(apple)}>
        <Text>Apple</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(shadcn)}>
        <Text>Shadcn</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(winui)}>
        <Text>WinUI</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(null)}>
        <Text>Gallery</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
