import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

const platforms = ["windows", "macos"] as const;

const right = (rect: { x: number; width: number }) => rect.x + rect.width;

for (const platform of platforms) {
  test(`${platform}: rich popup rows put their trailing note at the popup's trailing edge`, async () => {
    const app = await openGallery("./popup-open.fixture.tsx", { platform });
    await app.press("id:command-toggle");
    await app.waitFor("role:option[New file]");
    const commandPopup = app.layout("role:listbox")!;
    const commandRow = app.layout("role:option[New file]")!;
    const commandNote = app.layout("text:⌘N")!;
    expect(right(commandRow)).toBeLessThanOrEqual(right(commandPopup) + 1);
    expect(right(commandPopup) - right(commandNote)).toBeLessThanOrEqual(12);
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows("role:option[New file]"));

    await app.press("id:font-toggle");
    await app.waitFor("role:option[Georgia]");
    const fontPopup = app.layout("role:listbox")!;
    const fontRow = app.layout("role:option[Georgia]")!;
    const fontNote = app.layout("text:Not installed")!;
    expect(right(fontRow)).toBeLessThanOrEqual(right(fontPopup) + 1);
    expect(right(fontPopup) - right(fontNote)).toBeLessThanOrEqual(12);
  });

  test(`${platform}: opening a popup moves neither its trigger nor its container in any frame`, async () => {
    const app = await open("./popup-open.fixture.tsx", {
      platform,
      clock: {},
    });
    app.clock!.pause();
    const cases = [
      { box: "id:command-box", trigger: "id:command-toggle", ready: "role:option[New file]" },
      { box: "id:font-box", trigger: "id:font-toggle", ready: "role:option[Georgia]" },
      { box: "id:date-box", trigger: "id:date-toggle", ready: "role:button[Today]" },
      { box: "id:popover-box", trigger: "id:popover-toggle", ready: "text:Popover body" },
      { box: "id:menu-box", trigger: "id:menu-toggle", ready: "text:Menu item" },
    ];
    for (const item of cases) {
      const beforeBox = app.layout(item.box)!;
      const beforeTrigger = app.layout(item.trigger)!;
      const opening = app.press(item.trigger);
      let opened = false;
      await app.clock!.runFor(16);
      for (let frame = 0; frame < 12; frame++) {
        const box = app.layout(item.box);
        const trigger = app.layout(item.trigger);
        if (box) expect(box).toEqual(beforeBox);
        if (trigger) expect(trigger).toEqual(beforeTrigger);
        if (app.shows(item.ready)) opened = true;
        await app.clock!.runFor(16);
      }
      await app.waitFor(item.ready);
      await opening;
      expect(opened).toBe(true);
      expect(app.layout(item.box)).toEqual(beforeBox);
      expect(app.layout(item.trigger)).toEqual(beforeTrigger);
      await app.keyboard.press("escape");
      await app.clock!.runFor(300);
    }
  });
}
