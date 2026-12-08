// An overlay's look is classes: the app's `class` after ours restyles the panel it paints, and
// `style` still wins over every class. Every part that can be read back (a popover's surface, an
// image viewer's ground and the ink a panel hands down) is here twice: once as the look draws it,
// once with the app's own class, plus a reference view per theme colour to compare against.
import { colors } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { Dialog, DialogContent, DialogTitle } from "../../../packages/ui/dialog";
import { ImageViewer, type ImageViewerImage } from "../../../packages/ui/image-viewer";
import { Popover, PopoverContent } from "../../../packages/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../../packages/ui/sheet";

const PHOTO: ImageViewerImage = { src: "https://example.invalid/sunrise.jpg", alt: "A sunrise" };

function App() {
  const photo = signal<ImageViewerImage | null>(PHOTO);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Text class="text-destructive">Reference ink</Text>
      <Text style={{ color: colors.accent }}>Accent ink</Text>
      <View testID="ref-fill" class="bg-destructive" style={{ width: 8, height: 8 }} />
      <View testID="ref-accent" style={{ backgroundColor: colors.accent, width: 8, height: 8 }} />

      <Popover defaultOpen>
        <PopoverContent testID="pop-plain">
          <Text>Plain panel</Text>
        </PopoverContent>
      </Popover>
      <Popover defaultOpen>
        <PopoverContent testID="pop-over" class="bg-destructive">
          <Text>Over panel</Text>
        </PopoverContent>
      </Popover>
      <Popover defaultOpen>
        <PopoverContent
          testID="pop-styled"
          class="bg-destructive"
          style={{ backgroundColor: colors.accent }}
        >
          <Text>Styled panel</Text>
        </PopoverContent>
      </Popover>

      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Dialog plain</DialogTitle>
          <Text>Dialog plain text</Text>
        </DialogContent>
      </Dialog>
      <Dialog defaultOpen>
        <DialogContent class="text-destructive">
          <DialogTitle>Dialog over</DialogTitle>
          <Text>Dialog over text</Text>
        </DialogContent>
      </Dialog>
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Dialog styled</DialogTitle>
          <Text class="text-destructive" style={{ color: colors.accent }}>
            Dialog styled text
          </Text>
        </DialogContent>
      </Dialog>

      {/* A sheet's title has its own ink, so the class goes on that part: `SheetTitle` joins the
          app's class after ours. (The panel's ink reaches the rest of the body: see sheet-class.) */}
      <Sheet defaultOpen>
        <SheetContent>
          <SheetHeader>
            <SheetTitle class="text-destructive">Sheet over text</SheetTitle>
          </SheetHeader>
        </SheetContent>
      </Sheet>

      <ImageViewer testID="view-plain" image={photo()} animation="none" onClose={() => {}} />
      <ImageViewer
        testID="view-over"
        image={photo()}
        animation="none"
        groundClass="bg-destructive"
        onClose={() => {}}
      />
    </View>
  );
}

mount(App);
