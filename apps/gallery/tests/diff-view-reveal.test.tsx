import { expect, open, test } from "nsh/test";

interface VisibleLines {
  start: number;
  end: number;
}

const shownSides = (texts: string[], prefix: string) => {
  const line = texts.find((text) => text.startsWith(prefix)) ?? "";
  const [oldSide, newSide] = line.slice(prefix.length).split("|");
  const parse = (side: string): VisibleLines | null => {
    if (side == null || side === "none") return null;
    const [start, end] = side.split("-").map(Number);
    return { start: start!, end: end! };
  };
  return { old: parse(oldSide!), new: parse(newSide!) };
};

test("a DiffView reports the visible range through the event and the ref", async () => {
  const app = await open("./diff-view-reveal.fixture.tsx");
  await app.waitUntil(() => shownSides(app.texts(), "visible=").new != null);
  const first = shownSides(app.texts(), "visible=");
  expect(first.old).not.toBeNull();
  expect(first.new).not.toBeNull();

  await app.press("text:Read visible range");
  await app.waitUntil(() => {
    const visible = app.texts().find((text) => text.startsWith("visible="));
    const read = app.texts().find((text) => text.startsWith("read="));
    return visible != null && read === visible.replace("visible=", "read=");
  });
  expect(shownSides(app.texts(), "read=").new).toEqual(shownSides(app.texts(), "visible=").new);

  await app.press("text:Reveal line");
  await app.waitUntil(() => {
    const newLines = shownSides(app.texts(), "visible=").new;
    return (
      newLines != null &&
      first.new != null &&
      newLines.start > first.new.start &&
      newLines.start <= 150 &&
      newLines.end >= 150
    );
  });
  const revealed = shownSides(app.texts(), "visible=");
  expect(revealed.new?.start).toBeLessThanOrEqual(150);
  expect(revealed.new?.end).toBeGreaterThanOrEqual(150);

  await app.press("text:Read visible range");
  await app.waitUntil(() => {
    const visible = app.texts().find((text) => text.startsWith("visible="));
    const read = app.texts().find((text) => text.startsWith("read="));
    return visible != null && read === visible.replace("visible=", "read=");
  });
  expect(shownSides(app.texts(), "read=").new).toEqual(revealed.new);
});
