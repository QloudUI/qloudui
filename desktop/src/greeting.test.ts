import { expect, it } from "vitest";
import { greeting } from "./greeting";

it("greets by the hour, by first name only, and says what the desktop is", () => {
  expect(greeting(9, null, "Midnight City", "new")).toBe("Good morning. Midnight City is ready for your first change.");
  expect(greeting(13, "", "Cumulus", "yours")).toBe("Good afternoon. You're making Cumulus your own.");
  expect(greeting(20, "  Ada Example ", "Cumulus", "saved")).toBe("Good evening, Ada. Cumulus is saved in your library.");
  expect(greeting(2, "Ada", "Cumulus", "yours")).toBe("Still up, Ada? You're making Cumulus your own.");
});
