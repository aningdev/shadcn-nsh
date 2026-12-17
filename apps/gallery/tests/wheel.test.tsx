import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

function offsetOf(texts: string[]) {
  const line = texts.find((t) => t.startsWith("offset="));
  expect(line).toBeDefined();
  return Number(line!.slice("offset=".length));
}

test("the wheel scrolls a scroll area and stops at its ends", async () => {
  const app = await openGallery("./scrollbar.fixture.tsx");

  expect(offsetOf(app.texts())).toBe(0);
  await app.wheel("label:Inbox", { y: 100 });
  expect(offsetOf(app.texts())).toBe(100);

  // Past the top it stays at the top.
  await app.wheel("label:Inbox", { y: -500 });
  expect(offsetOf(app.texts())).toBe(0);

  // Past the end it stays at the end.
  await app.wheel("label:Inbox", { y: 2000 });
  expect(offsetOf(app.texts())).toBe(440);
  await app.wheel("label:Inbox", { y: 500 });
  expect(offsetOf(app.texts())).toBe(440);
});

test("the wheel scrolls a long list and stops at its ends", async () => {
  const app = await openGallery("./message-scroller-start.fixture.tsx");
  const state = () =>
    app
      .texts()
      .filter((t) => t.startsWith("at") || t.startsWith("offset="))
      .join(" ");

  expect(state()).toBe("atStart=true atEnd=false offset=0");
  await app.wheel("label:Conversation", { y: 100 });
  expect(state()).toBe("atStart=false atEnd=false offset=100");

  // Past the end it stays at the end.
  await app.wheel("label:Conversation", { y: 5000 });
  expect(state()).toBe("atStart=false atEnd=true offset=464");
  await app.wheel("label:Conversation", { y: 500 });
  expect(state()).toBe("atStart=false atEnd=true offset=464");

  // Back to the top and no further.
  await app.wheel("label:Conversation", { y: -5000 });
  expect(state()).toBe("atStart=true atEnd=false offset=0");
  await app.wheel("label:Conversation", { y: -500 });
  expect(state()).toBe("atStart=true atEnd=false offset=0");
});

test("the wheel scrolls a carousel and stops at its ends", async () => {
  const app = await openGallery("./carousel-arrow.fixture.tsx");
  const onlyX = () => app.layout("label:Only")?.x;

  expect(onlyX()).toBe(16);
  // The last slide is reached and not passed.
  await app.wheel("label:Only", { x: 1000 });
  expect(onlyX()).toBe(-224);
  await app.wheel("label:Second", { x: 500 });
  expect(onlyX()).toBe(-224);

  // The first slide is reached and not passed.
  await app.wheel("label:Second", { x: -1000 });
  expect(onlyX()).toBe(16);
  await app.wheel("label:Only", { x: -500 });
  expect(onlyX()).toBe(16);
});

test("a swipe moves a carousel to the slide it rests on", async () => {
  const app = await open("./carousel-wheel.fixture.tsx", {
    platform: "ios",
    reducedMotion: true,
  });
  await app.drag("label:Harbor", { x: -240 });
  await app.waitUntil(() => app.texts().includes("index:1"));
  expect(app.accessibility("id:dot-1")?.selected).toBe(true);
});
