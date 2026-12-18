import { readdir } from "node:fs/promises";
import { homedir, networkInterfaces, tmpdir } from "node:os";
import { join } from "node:path";

/**
 * Runs an app on a paired iPhone or iPad: `bun run dev:ios [app] [nsh run args…]` (default app
 * `apps/showcase`). `nsh run --target ios` builds a development host for a physical device only
 * with `--sign <identity>` and `--profile <file.mobileprovision>`, and NSH reads neither from the
 * environment or `nsh.json`, so this finds them on this Mac and passes them:
 *
 * - the device: `--device <name|UDID>` when given, else the one physical device `xcrun devicectl`
 *   lists as connected;
 * - the identity: `NSH_IOS_SIGN`, else the one "Apple Development" identity in the keychain;
 * - the profiles: `NSH_IOS_PROFILE` (paths joined by `:`), else every unexpired iOS development
 *   profile Xcode keeps that lists the device. NSH signs with the one covering the app's bundle id.
 *
 * The device reaches the dev server at this Mac's private IPv4 address on Wi-Fi or Ethernet (NSH
 * takes 10.x, 172.16–31.x and 192.168.x only), so a network handing out other addresses fails
 * before the build; a phone's hotspot works.
 *
 * A free (personal team) profile lasts seven days; when none is left, building any project with
 * that bundle id to the device from Xcode makes a new one.
 */
import { $ } from "bun";

export type Device = { udid: string; name: string; physical: boolean; connected: boolean };
export type Profile = {
  path: string;
  name: string;
  expires: Date;
  ios: boolean;
  devices: string[];
  allDevices: boolean;
};

const PROFILE_DIRS = [
  join(homedir(), "Library/Developer/Xcode/UserData/Provisioning Profiles"),
  join(homedir(), "Library/MobileDevice/Provisioning Profiles"),
];

/** The "Apple Development" identities `security find-identity -v -p codesigning` lists. */
export function developmentIdentities(listing: string): string[] {
  return [...listing.matchAll(/"(Apple Development: [^"]+)"/g)].map((m) => m[1]!);
}

/** The private IPv4 addresses on Wi-Fi or Ethernet adapters, as NSH's `lan_ips` reads them. */
export function lanAddresses(
  interfaces: Record<string, { family: string | number; address: string }[] | undefined>,
): string[] {
  return Object.entries(interfaces)
    .filter(([name]) => ["en", "eth", "wl"].some((p) => name.startsWith(p)))
    .flatMap(([, addrs]) => addrs ?? [])
    .filter((a) => (a.family === "IPv4" || a.family === 4) && isPrivate(a.address))
    .map((a) => a.address);
}

function isPrivate(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || (a === 172 && b! >= 16 && b! <= 31) || (a === 192 && b === 168);
}

/** The device `want` names (name or UDID), else the one connected physical device. */
export function pickDevice(devices: Device[], want?: string): Device {
  if (want) {
    const named = devices.find((d) => d.udid === want || d.name === want);
    if (!named)
      throw new Error(
        `no device named ${want}: xcrun devicectl list devices lists ${names(devices)}`,
      );
    return named;
  }
  const physical = devices.filter((d) => d.physical && d.connected);
  if (physical.length === 1) return physical[0]!;
  if (physical.length === 0)
    throw new Error(
      "no iPhone or iPad is connected: plug it in or join it to this Mac's network (bun run dev:showcase -- --target ios runs on a simulator)",
    );
  throw new Error(`several devices are connected (${names(physical)}): pass --device <name|UDID>`);
}

/** The profiles that can sign for `udid` now: iOS, unexpired, listing it. */
export function usableProfiles(profiles: Profile[], udid: string, now = new Date()): Profile[] {
  return profiles.filter(
    (p) => p.ios && p.expires > now && (p.allDevices || p.devices.includes(udid)),
  );
}

function names(devices: Device[]): string {
  return devices.map((d) => `${d.name} (${d.udid})`).join(", ") || "none";
}

async function devices(): Promise<Device[]> {
  const out = join(tmpdir(), `devicectl-${process.pid}.json`);
  await $`xcrun devicectl list devices --quiet --json-output ${out}`.quiet();
  const json = (await Bun.file(out).json()) as {
    result: {
      devices: {
        hardwareProperties: { udid: string; reality: string };
        deviceProperties: { name: string };
        connectionProperties: { tunnelState?: string };
      }[];
    };
  };
  return json.result.devices.map((d) => ({
    udid: d.hardwareProperties.udid,
    name: d.deviceProperties.name,
    physical: d.hardwareProperties.reality === "physical",
    connected: d.connectionProperties.tunnelState === "connected",
  }));
}

async function readProfile(path: string): Promise<Profile | undefined> {
  const plist = await $`security cms -D -i ${path}`.quiet().nothrow();
  if (plist.exitCode !== 0) return undefined;
  const field = async (key: string, format: "raw" | "json") => {
    const r = await $`plutil -extract ${key} ${format} -o - - < ${plist.stdout}`.quiet().nothrow();
    return r.exitCode === 0 ? r.stdout.toString().trim() : undefined;
  };
  const [name, expires, platform, devices, all] = await Promise.all([
    field("Name", "raw"),
    field("ExpirationDate", "raw"),
    field("Platform", "json"),
    field("ProvisionedDevices", "json"),
    field("ProvisionsAllDevices", "raw"),
  ]);
  return {
    path,
    name: name ?? path,
    expires: new Date(expires ?? 0),
    ios: (platform ?? "").includes("iOS"),
    devices: devices ? (JSON.parse(devices) as string[]) : [],
    allDevices: all === "true",
  };
}

async function installedProfiles(): Promise<Profile[]> {
  const paths = (
    await Promise.all(
      PROFILE_DIRS.map(async (dir) =>
        (await readdir(dir).catch(() => [] as string[]))
          .filter((f) => f.endsWith(".mobileprovision"))
          .map((f) => join(dir, f)),
      ),
    )
  ).flat();
  return (await Promise.all(paths.map(readProfile))).filter((p): p is Profile => p !== undefined);
}

async function identity(): Promise<string> {
  if (process.env.NSH_IOS_SIGN) return process.env.NSH_IOS_SIGN;
  const found = developmentIdentities(await $`security find-identity -v -p codesigning`.text());
  if (found.length === 1) return found[0]!;
  if (found.length === 0)
    throw new Error(
      "no Apple Development identity in the keychain: sign in to Xcode (Settings → Accounts) and create one, or set NSH_IOS_SIGN",
    );
  throw new Error(
    `several Apple Development identities (${found.join("; ")}): set NSH_IOS_SIGN to one`,
  );
}

async function main(argv: string[]) {
  const app = argv[0] && !argv[0].startsWith("-") ? argv.shift()! : "apps/showcase";
  const at = argv.indexOf("--device");
  const want = at >= 0 ? argv.splice(at, 2)[1] : undefined;
  const device = pickDevice(await devices(), want);
  if (lanAddresses(networkInterfaces()).length === 0) {
    const seen = Object.entries(networkInterfaces())
      .filter(([n]) => n.startsWith("en"))
      .flatMap(([n, a]) =>
        (a ?? []).filter((x) => x.family === "IPv4").map((x) => `${n} ${x.address}`),
      );
    throw new Error(
      `the device reaches the dev server at this Mac's private LAN address (10.x, 172.16–31.x or 192.168.x on Wi-Fi or Ethernet), and there is none (${seen.join(", ") || "no IPv4 address"}): join both to a network that hands out one, such as the phone's hotspot`,
    );
  }
  const sign = await identity();
  let profiles = process.env.NSH_IOS_PROFILE?.split(":").filter(Boolean);
  if (!profiles) {
    const all = await installedProfiles();
    const usable = usableProfiles(all, device.udid);
    if (usable.length === 0) {
      const stale = all.filter((p) => p.devices.includes(device.udid));
      throw new Error(
        stale.length > 0
          ? `every profile listing ${device.name} has expired (${stale.map((p) => `${p.name}, ${p.expires.toISOString().slice(0, 10)}`).join("; ")}): build to the device once from Xcode with that bundle id to renew it, or set NSH_IOS_PROFILE`
          : `no development profile lists ${device.name} (${device.udid}): build to it once from Xcode with the app's bundle id, or set NSH_IOS_PROFILE`,
      );
    }
    profiles = usable.map((p) => p.path);
    for (const p of usable)
      console.log(`profile: ${p.name} (until ${p.expires.toISOString().slice(0, 10)})`);
  }
  console.log(`device: ${device.name} (${device.udid})\nidentity: ${sign}`);
  const args = [
    "run",
    app,
    "--target",
    "ios",
    "--device",
    device.udid,
    "--sign",
    sign,
    ...profiles.flatMap((p) => ["--profile", p]),
    ...argv,
  ];
  const child = Bun.spawn(["nsh", ...args], { stdio: ["inherit", "inherit", "inherit"] });
  process.exit(await child.exited);
}

if (import.meta.main) {
  main(process.argv.slice(2)).catch((e: Error) => {
    console.error(`dev:ios: ${e.message}`);
    process.exit(1);
  });
}
