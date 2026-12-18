import { describe, expect, test } from "bun:test";

import {
  developmentIdentities,
  lanAddresses,
  pickDevice,
  usableProfiles,
  type Device,
  type Profile,
} from "./ios-device";

const phone: Device = { udid: "0000-PHONE", name: "My iPhone", physical: true, connected: true };
const sim: Device = { udid: "SIM-1", name: "iPhone 18 Pro", physical: false, connected: true };

describe("dev:ios", () => {
  test("identities: only Apple Development ones", () => {
    const listing = `  1) ABC "Apple Development: a@b.c (TEAM1)"
  2) DEF "Developer ID Application: X (TEAM2)"
     2 valid identities found`;
    expect(developmentIdentities(listing)).toEqual(["Apple Development: a@b.c (TEAM1)"]);
  });

  test("device: the one connected physical device, or the one named", () => {
    expect(pickDevice([sim, phone]).udid).toBe("0000-PHONE");
    expect(pickDevice([sim, phone], "iPhone 18 Pro").udid).toBe("SIM-1");
    expect(() => pickDevice([sim])).toThrow("no iPhone or iPad is connected");
    expect(() => pickDevice([phone, { ...phone, udid: "0000-PAD" }])).toThrow("pass --device");
    expect(() => pickDevice([phone], "Nope")).toThrow("no device named Nope");
  });

  test("LAN: private IPv4 on Wi-Fi or Ethernet only", () => {
    const v4 = (address: string) => ({ family: "IPv4", address });
    expect(
      lanAddresses({
        en1: [v4("21.64.52.41")],
        en10: [v4("169.254.51.174")],
        utun5: [v4("100.110.17.127")],
        lo0: [v4("127.0.0.1")],
      }),
    ).toEqual([]);
    expect(
      lanAddresses({ en0: [v4("192.168.1.8"), { family: "IPv6", address: "fe80::1" }] }),
    ).toEqual(["192.168.1.8"]);
    expect(lanAddresses({ en0: [v4("172.20.10.2")], en1: [v4("10.0.0.3")] })).toEqual([
      "172.20.10.2",
      "10.0.0.3",
    ]);
  });

  test("profiles: iOS, unexpired, listing the device", () => {
    const now = new Date("2026-12-18T00:00:00Z");
    const p = (over: Partial<Profile>): Profile => ({
      path: "p",
      name: "p",
      expires: new Date("2026-12-24T00:00:00Z"),
      ios: true,
      devices: ["0000-PHONE"],
      allDevices: false,
      ...over,
    });
    const ok = p({ path: "ok" });
    const profiles = [
      ok,
      p({ path: "expired", expires: new Date("2026-12-17T00:00:00Z") }),
      p({ path: "other", devices: ["OTHER"] }),
      p({ path: "mac", ios: false }),
      p({ path: "all", devices: [], allDevices: true }),
    ];
    expect(usableProfiles(profiles, "0000-PHONE", now).map((x) => x.path)).toEqual(["ok", "all"]);
  });
});
