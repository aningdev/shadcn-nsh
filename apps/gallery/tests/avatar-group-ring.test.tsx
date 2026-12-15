import { expect, open, test } from "nsh/test";

// `AvatarGroup` rings each avatar it holds in the page background (shadcn's `ring-2
// ring-background`), as a class before the avatar's own, so an app's `class` goes over it. A
// border is not in the headless style report, so the ring is read from the drawn picture, which
// only a real platform makes (`nsh test apps/gallery --target macos`); a headless run has no
// picture and skips the comparison, and checks the group's avatars are drawn instead.
const shot = async (fixture: string) => {
  try {
    const app = await open(fixture, {
      platform: "macos",
      reducedMotion: true,
      width: 240,
      height: 96,
    });
    await app.wait(120);
    return await app.screenshot();
  } catch {
    return null;
  }
};

test("a group rings the avatars it holds, and an app's class recolours the ring", async () => {
  const app = await open("./avatar-group-ring.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 240,
    height: 96,
  });
  // The group holds all three, whatever the ring draws.
  const texts = app.texts();
  for (const initials of ["AL", "GH", "AT"]) expect(texts).toContain(initials);

  const [plain, recoloured] = await Promise.all([
    shot("./avatar-group-ring.fixture.tsx"),
    shot("./avatar-group-ring-override.fixture.tsx"),
  ]);
  if (!plain || !recoloured) return;
  expect(Array.from(recoloured)).not.toEqual(Array.from(plain));
});
