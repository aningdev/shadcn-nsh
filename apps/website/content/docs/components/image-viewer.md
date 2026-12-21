---
title: ImageViewer
description: One image full screen over a dimmed ground, fitted, with pinch and keyboard zoom, drag to pan and swipe down to close.
related: [dialog, text-view]
component: true
demo: image-viewer
---

## Installation

```npm
npx shadcn-nsh@latest add image-viewer
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ImageViewer } from "shadcn-nsh/image-viewer";
```

## Usage

```tsx
import { ImageViewer } from "@/components/ui/image-viewer";
```

```tsx
const image = signal<ImageViewerImage | null>(null);

<ImageViewer image={image()} onClose={() => image.set(null)} />;
```

The viewer is open while `image` is set, and asks to close through `onClose` — the close button,
Escape, the back button, a press on the ground, a swipe down — so set `image` back to `null` there.
A pinch zooms to 4×, a double tap or click to 2.5× at the point, a drag pans a zoomed image, and at
1× a drag down closes it. The viewer takes the keyboard focus when it opens: `+` / `=` zooms in a
step, `-` zooms out a step, `0` resets to 1×, and the arrow keys pan a zoomed image a step in that
direction. Screen readers offer zoom in, zoom out and reset zoom.

## Examples

### An image viewer

```tsx
const image = signal<ImageViewerImage | null>(null);

<View style={{ flexDirection: "row", gap: 8 }}>
  <Each of={photos}>
    {(photo) => (
      <Pressable
        accessibilityLabel={photo().alt}
        onPress={() => image.set({ src: photo().large, alt: photo().alt })}
      >
        <Image src={photo().thumbnail} style={{ width: "100%", height: 96, objectFit: "cover" }} />
      </Pressable>
    )}
  </Each>
</View>
<ImageViewer image={image()} onClose={() => image.set(null)} />;
```

## API

`ImageViewer` is a [`Dialog`](/components/dialog) drawn as a page of its own on every platform —
the shell's page look, filled transparent over the image's ground, with `scroll={false}` — so every
prop of `DialogContent` passes through but `width`, `scroll` and `children`; `style` goes over the
page's, and `animation` defaults to `"fade"`.

| Part          | Props                                                                     | Description                                                                        |
| ------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `ImageViewer` | `image`: `{ src: string; alt?: string } \| null`; `onClose`: `() => void` | The viewer, open while `image` is set. The image stays while the dialog fades out. |

### ImageViewer

<!-- api:ImageViewer -->

| Prop           | Type                       | Default |
| -------------- | -------------------------- | ------- |
| `image`        | `ImageViewerImage \| null` |         |
| `onClose`      | `() => void`               |         |
| `groundClass`  | `string`                   |         |
| `captionClass` | `string`                   |         |
| `closeClass`   | `string`                   |         |

<!-- /api -->

There are no `ImageViewerClose` or `ImageViewerCaption` parts: the close button is always there and
the caption is always the `alt`, which is also the image's name for screen readers. The ground is
the fixed `MEDIA_GROUND`, dark in either appearance, with `MEDIA_INK` ink, and `groundClass`,
`captionClass` and `closeClass` paint over the ground, the caption's strip and the close button's
chip. A gallery of images in one viewer is the app's — set `image` to the next one. A
[`TextView`](/components/text-view) reports the image it was pressed on (`onImagePress`) in
this shape.
