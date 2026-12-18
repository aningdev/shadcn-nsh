import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const line = (texts: string[], name: string) =>
  texts.find((text) => text.startsWith(`${name} `))?.slice(name.length + 1);

test("a page pushed on the stack shows its title and a back button named Back", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  expect(line(app.texts(), "routes")).toBe("first");
  expect(app.shows("label:Back")).toBe(false);
  expect(app.shows("text:First")).toBe(true);
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  expect(app.texts()).toContain("Second");
  // The page above the first has one — this library's ghost icon button, named "Back" — and the
  // first has none.
  expect(app.shows("id:page-second >> label:Back")).toBe(true);
  expect(app.shows("id:page-first >> label:Back")).toBe(false);
});

test("the header's back button reports the press and pops to the page below", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.press("label:Back");
  await app.waitUntil(() => line(app.texts(), "routes") === "first");
  expect(line(app.texts(), "backs")).toBe("1");
  expect(app.shows("label:Back")).toBe(false);
});

test("the platform's back pops the page, as `routes` follows", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.back();
  await app.waitUntil(() => line(app.texts(), "routes") === "first");
  expect(line(app.texts(), "backs")).toBe("1");
});

test("popOnBack={false} keeps the page while the press is reported, and the app pops it", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.press("text:Go to third");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second,third");
  await app.press("id:page-third >> label:Back");
  expect(line(app.texts(), "routes")).toBe("first,second,third");
  expect(line(app.texts(), "backs")).toBe("1");
  await app.press("text:Pop by hand");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
});

test("a header of the app's own is handed its page: it reports the depth and pops", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.press("text:Go to custom");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second,custom");
  // The page draws its own header: the slot says how deep it is, and its own Back pops it —
  // `onBackPress` hears the press first, then the stack pops (`popOnBack` is not set).
  expect(app.shows("label:Custom back")).toBe(true);
  expect(line(app.texts(), "depth")).toBe("3");
  await app.press("label:Custom back");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  expect(line(app.texts(), "backs")).toBe("1");
});

test("the slot's leading item is the back button on a page above another", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.press("text:Go to custom");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second,custom");
  await app.press("id:slot-leading >> role:button[Back]");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  expect(line(app.texts(), "backs")).toBe("1");
});

test("a PageHeader title given a function follows what it reads", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.press("text:Go to live");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second,live");
  // The title is an accessor: it draws nothing until the page folds, then the word it reads.
  expect(app.shows("id:page-live >> text:Folded")).toBe(false);
  await app.press("text:Fold");
  await app.waitUntil(() => app.shows("id:page-live >> text:Folded"));
});

test("a page's actions, as data and as parts, show at its header's end and report by id", async () => {
  const app = await openGallery("./nav-stack.fixture.tsx");
  await app.press("text:Go to second");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second");
  await app.press("text:Go to actions");
  await app.waitUntil(() => line(app.texts(), "routes") === "first,second,actions");
  // The data's action and the parts' follow one another in the header: icon buttons named by their
  // labels, a text button for the one with no icon, and More for the secondary one.
  await app.waitFor("id:page-actions >> label:Add");
  expect(app.shows("id:page-actions >> label:Star")).toBe(true);
  expect(app.shows("id:page-actions >> text:Edit")).toBe(true);
  expect(app.shows("id:page-actions >> label:More")).toBe(true);
  expect(app.shows("text:Archive all")).toBe(false);
  await app.press("id:page-actions >> label:Add");
  await app.waitUntil(() => line(app.texts(), "acted") === "add actionPress");
  // A part's press runs its own `onPress`, then the page's `onAction`; its label follows its child.
  await app.press("id:page-actions >> label:Star");
  await app.waitUntil(() => line(app.texts(), "acted") === "star actionPress");
  await app.waitFor("id:page-actions >> label:Unstar");
  await app.press("id:page-actions >> text:Edit");
  await app.waitUntil(() => line(app.texts(), "acted") === "edit actionPress");
  // The secondary action is a row of the More menu.
  await app.press("id:page-actions >> label:More");
  await app.press("text:Archive all");
  await app.waitUntil(() => line(app.texts(), "acted") === "archive-all menuSelect");
});

test("Android draws a page's actions in the system header; iOS leaves them to UIKit's bar buttons", async () => {
  const android = await openGallery("./nav-stack.fixture.tsx", { platform: "android" });
  await android.press("text:Go to second");
  await android.press("text:Go to actions");
  await android.waitUntil(() => line(android.texts(), "routes") === "first,second,actions");
  await android.press("label:Add");
  await android.waitUntil(() => line(android.texts(), "acted") === "add actionPress");
  // iOS takes them as `headerRightItems`, which the headless host does not draw: the page draws
  // no buttons of its own there, so none shows twice on a device.
  const ios = await openGallery("./nav-stack.fixture.tsx", { platform: "ios" });
  await ios.press("text:Go to second");
  await ios.press("text:Go to actions");
  await ios.waitUntil(() => line(ios.texts(), "routes") === "first,second,actions");
  expect(ios.shows("label:Add")).toBe(false);
  expect(ios.shows("label:More")).toBe(false);
});
