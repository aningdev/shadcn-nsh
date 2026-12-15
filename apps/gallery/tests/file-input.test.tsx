import { expect, open, test } from "nsh/test";

/**
 * A file input: the picker's files and the dropped ones join it, what `accept` and `maxSize` leave
 * out is refused and reported, a file it holds is taken away from its row, and one without
 * `multiple` replaces what it holds. The system's picker is answered by the test (`app.onPick`),
 * and a drop hands over `file:` URLs as a file manager does.
 */
test("a file input takes picked and dropped files and refuses what it does not accept", async () => {
  const app = await open("./file-input.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 360,
    height: 640,
  });
  const picked = (name: string, type: string) => ({ name, type, data: new Uint8Array(8) });

  // A PDF is taken: it joins the list, and the change says how.
  app.onPick(() => [picked("report.pdf", "application/pdf")]);
  await app.press("id:choose");
  await app.waitUntil(() => app.texts().includes("report.pdf"));
  expect(app.texts()).toContain("pick:pointer=report.pdf");
  // Its media, its name and its size are the attachment's parts, in a list of rows.
  expect(app.accessibility("label:Files")?.role).toBe("list");

  // A PNG's extension takes it, and a text file is refused by its type alone.
  app.onPick(() => [picked("photo.png", "image/png"), picked("notes.txt", "text/plain")]);
  await app.press("id:choose");
  await app.waitUntil(() => app.texts().includes("photo.png"));
  await app.waitUntil(() => app.texts().includes("notes.txt:fileType"));
  expect(app.texts()).toContain("notes.txt:fileType");
  expect(app.texts()).toContain("pick:pointer=report.pdf,photo.png");

  // Dropping a file hands over its `file:` URL: its name at the end, nothing read yet.
  await app.dropFiles("id:dropzone", ["file:///Users/ana/Draft%20two.pdf"]);
  await app.waitUntil(() => app.texts().includes("Draft two.pdf"));
  expect(app.texts()).toContain("drop:pointer=report.pdf,photo.png,Draft two.pdf");
  expect(app.texts()).toContain("0 B");

  // The remove button is named after its file, and takes it away.
  await app.press("label:Remove report.pdf");
  await app.waitUntil(() => !app.texts().includes("report.pdf"));
  expect(app.texts()).toContain("remove:pointer=photo.png,Draft two.pdf");
});

test("a file input without multiple holds one file, and a refused pick leaves it as it was", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./file-input.fixture.tsx", {
      platform,
      colorScheme: "light",
      width: 400,
      height: 700,
    });
    const picked = (name: string, type: string) => ({ name, type, data: new Uint8Array(8) });

    // A second pick replaces the one it holds: one at a time, without `multiple`.
    app.onPick(() => [picked("one.pdf", "application/pdf")]);
    await app.press("id:choose-one");
    await app.waitUntil(() => app.texts().includes("one.pdf"));
    app.onPick(() => [picked("two.pdf", "application/pdf")]);
    await app.press("id:choose-one");
    await app.waitUntil(() => app.texts().includes("two.pdf"));
    expect(app.texts()).not.toContain("one.pdf");
    expect(app.texts()).toContain("pick:pointer=two.pdf");

    // A picker that hands over a text file changes nothing: it is refused, and two.pdf stays.
    app.onPick(() => [picked("notes.txt", "text/plain")]);
    await app.press("id:choose-one");
    await app.waitUntil(() => app.texts().includes("notes.txt:fileType"));
    expect(app.texts()).toContain("two.pdf");
  }
});

/** More files dropped than it holds: the ones past `maxFiles` are refused, the rest kept —
 * `tooManyFiles`, told apart from what `accept` leaves out. */
test("a drop of more files than a file input holds keeps what fits and refuses the rest", async () => {
  const app = await open("./file-input.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 400,
    height: 700,
  });
  await app.dropFiles("id:dropzone-one", [
    "file:///Users/ana/one.pdf",
    "file:///Users/ana/two.pdf",
  ]);
  await app.waitUntil(() => app.texts().includes("two.pdf:tooManyFiles"));
  expect(app.texts()).toContain("one.pdf");
  expect(app.texts()).not.toContain("two.pdf");
});
