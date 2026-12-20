import { afterAll, describe, expect, it } from "vitest";
import { zoneTime } from "./widgets-draw";
import { WidgetProps } from "./schema/widgets";

// the offsets are measured from this computer's own zone: pin it, so the numbers are exact on any machine
const was = process.env.TZ;
process.env.TZ = "Europe/Rome";
afterAll(() => { process.env.TZ = was; });

describe("World Clock", () => {
  const winter = new Date(2026, 11, 20, 0, 19), summer = new Date(2026, 6, 1, 12, 0); // 00:19 on 20 Dec, noon on 1 Jul, in Rome
  const at = (tz: string, d: Date) => { const z = zoneTime(tz, d)!; return `${z.h}:${String(z.m).padStart(2, "0")} ${z.when}`; };

  it("says the time there, how far it is, and which day", () => {
    expect(at("Europe/Rome", winter)).toBe("0:19 Today");
    expect(at("Asia/Tokyo", winter)).toBe("8:19 Today, +8h");
    expect(at("America/New_York", winter)).toBe("18:19 Yesterday, -6h");
    expect(at("Asia/Kathmandu", winter)).toBe("5:04 Today, +4:45h");
    expect(zoneTime("Asia/Kathmandu", winter)!.short).toBe("+4:45h");
  });

  it("crosses the date line both ways", () => {
    expect(at("Pacific/Kiritimati", winter)).toBe("13:19 Today, +13h");
    expect(at("Pacific/Pago_Pago", winter)).toBe("12:19 Yesterday, -12h");
    expect(at("Pacific/Kiritimati", new Date(2026, 11, 20, 12, 0))).toBe("1:00 Tomorrow, +13h");
    expect(zoneTime("Pacific/Pago_Pago", winter)!.city).toBe("Pago Pago");
  });

  it("follows summer time on both sides", () => {
    expect(at("Australia/Sydney", winter)).toBe("10:19 Today, +10h"); // Sydney's summer, Rome's winter
    expect(at("Australia/Sydney", summer)).toBe("20:00 Today, +8h"); // and the other way round
    expect(at("UTC", summer)).toBe("10:00 Today, -2h");
  });

  it("draws nothing for a zone the browser doesn't know", () => expect(zoneTime("Mars/Olympus", winter)).toBeNull());

  it("lets a theme hold zone names, never a path or an address", () => {
    const ok = (zones: string[]) => WidgetProps.safeParse({ kind: "worldclock", look: "small", zones }).success;
    expect(ok(["Asia/Tokyo", "UTC", "America/Argentina/Buenos_Aires", "Etc/GMT+1"])).toBe(true);
    expect(ok([])).toBe(false);
    expect(ok(["A/B", "C/D", "E/F", "G/H", "I/J"])).toBe(false);
    for (const bad of ["../../etc/passwd", "https://x.com", "C:\\Windows", "/Asia/Tokyo", "Asia//Tokyo"]) expect(ok([bad])).toBe(false);
  });

  it("keeps Quick Launch's apps out of the theme", () => {
    expect(WidgetProps.safeParse({ kind: "launch", look: "bold" }).success).toBe(true);
    expect(WidgetProps.safeParse({ kind: "launch", look: "bold", apps: ["C:\\evil.exe"] }).success).toBe(false);
  });
});
