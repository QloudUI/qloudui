import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { checkTheme } from "./schema/theme";
import { dayPicks, FOLLOW, mix } from "./mix";
import { RecentChanges, TodaysDesktop } from "./dash-extras";
import { useDraft } from "./theme-state";
import { useTrial } from "./trial";

describe("Today's desktop", () => {
  it("is the same all day, changes from day to day, and every day's mix passes the check", () => {
    expect(dayPicks(new Date(2026, 11, 12, 8))).toEqual(dayPicks(new Date(2026, 11, 12, 23)));
    const year = Array.from({ length: 365 }, (_, i) => dayPicks(new Date(2026, 0, 1 + i)));
    expect(new Set(year.map((p) => JSON.stringify(p))).size).toBeGreaterThan(300);
    for (const p of year) { expect(p.colours).toBe(FOLLOW); expect(checkTheme(mix(p)).ok).toBe(true); }
  });

  it("Try it for 15 seconds starts a trial of today's mix", () => {
    render(<MemoryRouter><TodaysDesktop /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Try it for 15 seconds" }));
    const open = useTrial.getState().open;
    expect(open?.mode).toBe("trial");
    expect(open?.name).toMatch(/^Today's desktop, /);
    expect(useDraft.getState().draft.displays).toEqual(mix(dayPicks()).displays);
    useTrial.getState().goBack();
  });
});

describe("Your recent changes", () => {
  it("lists changes newest first, and Undo to here goes back to before that change", async () => {
    const { rerender } = render(<RecentChanges />);
    expect(screen.queryByRole("heading", { name: "Your recent changes" })).toBeNull(); // nothing changed yet: no card
    const start = useDraft.getState().draft;
    useDraft.getState().edit((d) => { d.designTokens.color.accent = "#123456"; });
    useDraft.getState().edit((d) => { d.components.find((c) => c.type === "dock")!.props.autoHide = !(d.components.find((c) => c.type === "dock")!.props as { autoHide: boolean }).autoHide; }, "x");
    rerender(<RecentChanges />);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items[0]).toMatch(/^Dock (hides until pointed at|always shows) Undo$/);
    expect(items[1]).toBe("Accent colour changed Undo this and newer");
    fireEvent.click(screen.getByRole("button", { name: "Undo this and newer: Accent colour changed" }));
    expect(useDraft.getState().draft).toEqual(start);
    expect(screen.getByRole("status").textContent).toBe("Undid Accent colour changed and everything after it."); // said even though the list has gone
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("status"))); // and the keyboard keeps its place
  });
});
