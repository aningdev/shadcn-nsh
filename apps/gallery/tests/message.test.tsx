import { expect, open, test } from "nsh/test";

test("a conversation's turns render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./message.fixture.tsx", { platform });
    for (const line of ["Ada", "Hello there", "9:41", "Hi Ada", "9:42"]) {
      expect(app.texts()).toContain(line);
    }
  }
});

test("a message on the end side mirrors its row", async () => {
  const app = await open("./message.fixture.tsx", { platform: "macos" });
  const incoming = app.layout("id:incoming-bubble");
  const outgoing = app.layout("id:outgoing-bubble");
  expect(incoming).toBeDefined();
  expect(outgoing).toBeDefined();
  expect(outgoing?.x ?? 0).toBeGreaterThan(incoming?.x ?? 0);
});
