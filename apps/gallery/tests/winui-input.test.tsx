import { type App, expect, open, test } from "nsh/test";

/** Each field's frame, and what takes the keys in it. */
const fields = [
  { frame: "id:input", keys: "id:input" },
  { frame: "id:textarea", keys: "id:textarea" },
  { frame: "id:number", keys: "id:number" },
  { frame: "id:group", keys: "id:group-input" },
  { frame: "id:combobox", keys: "label:Assignee" },
] as const;

const ground = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor;

function dumped(app: App, name: string): Record<string, unknown> {
  const line = app.texts().find((text) => text.startsWith(`${name}=`));
  if (!line) throw new Error(`missing ${name}`);
  return JSON.parse(line.slice(name.length + 1));
}

const opened = (colorScheme: "light" | "dark") =>
  open("./winui-input.fixture.tsx", { platform: "windows", colorScheme, reducedMotion: true });

for (const scheme of ["light", "dark"] as const) {
  test(`WinUI text fields rest, hover and take the keys as TextBox, ${scheme}`, async () => {
    const app = await opened(scheme);
    // texts() reads what is on screen: the fixture's lines sit below the fields.
    await app.setViewport(900, 1400);
    await app.press("text:WinUI");

    const light = scheme === "light";
    const rest = light ? "#ffffffb3" : "#ffffff0f";
    const hover = light ? "#f9f9f980" : "#ffffff15";
    const active = light ? "#ffffffff" : "#1e1e1eb3";
    for (const { frame } of fields) expect(ground(app, frame)).toBe(rest);
    const locked = ground(app, "id:disabled");
    expect(locked).not.toBe(rest);
    await app.hover("id:disabled");
    expect(ground(app, "id:disabled")).toBe(locked);

    for (const { frame } of fields) {
      await app.hover(frame);
      expect(ground(app, frame)).toBe(hover);
    }

    // With the keys: the input-active ground, which the pointer over the field does not cover.
    for (const { frame, keys } of fields) {
      await app.type(keys, "1");
      await app.hover(frame);
      expect(ground(app, frame)).toBe(active);
      await app.hover("id:other");
      expect(ground(app, frame)).toBe(active);
    }
    // The keys have left every field but the last.
    for (const { frame } of fields.slice(0, -1)) {
      expect(ground(app, frame)).toBe(rest);
      await app.hover(frame);
      expect(ground(app, frame)).toBe(hover);
    }

    // The edge is one color all round (a corner whose sides differ in color is drawn broken), with
    // the bottom line an inset shadow inside it: 1 point at rest, a 2-point accent with the keys.
    const idle = dumped(app, "rest");
    const focused = dumped(app, "focus");
    const line = (style: Record<string, unknown>) =>
      (style.boxShadow as { x: number; y: number; color: string; inset?: boolean }[])[0];
    expect(idle.borderWidth).toBe(1);
    expect(idle.borderBottomColor).toBeUndefined();
    expect(line(idle)).toMatchObject({ x: 0, y: -1, inset: true });
    expect(line(idle).color).not.toBe(idle.borderColor);
    expect(focused.borderBottomColor).toBeUndefined();
    expect(focused.borderColor ?? idle.borderColor).toBe(idle.borderColor);
    expect(line(focused)).toMatchObject({ x: 0, y: -2, inset: true });
    expect(line(focused).color).not.toBe(line(idle).color);
  });
}

test("Gallery text fields rest on field.ground under the inset shade, and keep it under the pointer and with the keys", async () => {
  const app = await opened("light");
  await app.setViewport(900, 1400);
  // `field.shade: "inset"` lends its shadow only: the ground is the theme's `field.ground`.
  const stated = dumped(app, "ground") as unknown as string;
  for (const { frame } of fields) expect(ground(app, frame)).toBe(stated);
  const rest = fields.map(({ frame }) => ground(app, frame));
  for (const [index, { frame, keys }] of fields.entries()) {
    await app.hover(frame);
    expect(ground(app, frame)).toBe(rest[index]);
    await app.type(keys, "1");
    expect(ground(app, frame)).toBe(rest[index]);
  }
});
