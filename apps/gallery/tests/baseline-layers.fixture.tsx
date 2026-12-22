import { LAYERS, resolveSurface, selectTheme, type SurfaceLayerName } from "@shadcn-nsh/theme";
import { createAnimatedValue, mount, Scroll, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CollapsingHeader,
  CollapsingHeaderBackdrop,
  CollapsingHeaderBar,
  CollapsingHeaderDescription,
  CollapsingHeaderTitle,
  createNavStack,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  NavStack,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SplitViewSidebar,
  toast,
  Toaster,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../packages/ui";

selectTheme(apple);

const chromeNav = createNavStack([{ name: "root" }]);

/** The platform material a layer receives on the current platform and theme. */
const probe = (layer: SurfaceLayerName) =>
  JSON.stringify({
    mode: resolveSurface({ layer: layer }).materialMode,
    platformProps: resolveSurface({ layer: layer }).platformProps,
  });

function App() {
  const events = signal<string[]>([]);
  const scroll = createAnimatedValue(0);
  const slide = signal(0);
  const push = (line: string) => events.set([...events(), line]);
  return (
    <View style={{ flex: 1, padding: 12, gap: 10 }}>
      <Text testID="events">{() => `events:${events().join(",")}`}</Text>
      <Text>{`chrome=${probe("chrome")}`}</Text>
      <Text>{`dock=${probe("dock")}`}</Text>
      <Text>{`modal=${probe("modal")}`}</Text>
      <Text>{`popover=${probe("popover")}`}</Text>
      <Text>{`toast=${probe("toast")}`}</Text>
      <Text>{`tooltip=${probe("tooltip")}`}</Text>
      <Text>{`order=modal:${LAYERS.modal.order},toast:${LAYERS.toast.order}`}</Text>

      <Card testID="layer-base">
        <CardHeader>
          <CardTitle>Base layer</CardTitle>
          <CardDescription>Page content on the page background.</CardDescription>
        </CardHeader>
        <CardContent>
          <Text>Body</Text>
        </CardContent>
      </Card>
      <View style={{ height: 88, width: 220 }}>
        <Scroll scrollValue={scroll} style={{ flex: 1 }}>
          <CollapsingHeader
            testID="layer-sticky"
            scroll={scroll}
            expandedHeight={76}
            collapsedHeight={28}
          >
            <CollapsingHeaderBackdrop>
              <View style={{ flex: 1 }} />
            </CollapsingHeaderBackdrop>
            <CollapsingHeaderDescription>Sticky header</CollapsingHeaderDescription>
            <CollapsingHeaderBar>
              <CollapsingHeaderTitle>Section</CollapsingHeaderTitle>
            </CollapsingHeaderBar>
          </CollapsingHeader>
        </Scroll>
      </View>
      <View style={{ height: 72, width: 240 }}>
        <NavStack state={chromeNav}>
          {() => (
            <SplitViewSidebar testID="layer-chrome" title="Sidebar layer">
              <Text>Chrome body</Text>
            </SplitViewSidebar>
          )}
        </NavStack>
      </View>
      <Carousel
        index={slide()}
        looping
        accessibilityLabel="Dock layer"
        onChange={(next) => slide.set(next)}
      >
        <CarouselContent style={{ width: 220, height: 36 }}>
          <CarouselItem accessibilityLabel="First">
            <Text>First</Text>
          </CarouselItem>
          <CarouselItem accessibilityLabel="Second">
            <Text>Second</Text>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious glass accessibilityLabel="Previous dock" />
        <CarouselNext glass accessibilityLabel="Next dock" />
      </Carousel>

      <Input testID="outside-field" placeholder="Outside field" />
      <Tooltip>
        <TooltipTrigger testID="outside-tip">Hover outside</TooltipTrigger>
        <TooltipContent>Outside tip</TooltipContent>
      </Tooltip>
      <Toaster />

      <Dialog>
        <DialogTrigger testID="open-dialog">Open layers</DialogTrigger>
        <DialogContent testID="dialog-layer">
          <DialogHeader>
            <DialogTitle>Layers</DialogTitle>
          </DialogHeader>
          <Input
            testID="dialog-field"
            placeholder="Type here"
            onValueChange={(value) => {
              if (value === "a") {
                toast("Toast over dialog", {
                  testID: "dialog-toast",
                  duration: Infinity,
                  action: { label: "Undo", onPress: () => push("undone") },
                });
              }
            }}
          />
          <Button testID="dialog-action" onPress={() => push("dialog")}>
            Dialog action
          </Button>
          <Menu>
            <MenuTrigger testID="menu-trigger">Open menu</MenuTrigger>
            <MenuContent>
              <MenuItem onSelect={() => push("menu")}>
                <Text>Menu item</Text>
              </MenuItem>
              <MenuItem onSelect={() => push("other")}>
                <Text>Other item</Text>
              </MenuItem>
            </MenuContent>
          </Menu>
          <Popover>
            <PopoverTrigger testID="popover-trigger">Open popover</PopoverTrigger>
            <PopoverContent testID="popover-content">
              <Button testID="popover-action" onPress={() => push("popover")}>
                Popover action
              </Button>
              <Tooltip>
                <TooltipTrigger>Hover in popover</TooltipTrigger>
                <TooltipContent>Popover tip</TooltipContent>
              </Tooltip>
            </PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
