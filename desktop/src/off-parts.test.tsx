import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.hoisted(() => { window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never; });
import { TEMPLATES } from "./schema/theme";
import { useDraft } from "./theme-state";
import { isOff } from "./off-parts";
import { describe as describeChange } from "./change-words";
import { LauncherPage, StartPage, TaskbarPage, TrayPage, WindowsPage } from "./shell-parts";
import { IslandPage } from "./island-page";
import { NotificationsPage } from "./notifications-page";
import { DesktopPage } from "./desktop";

const PAGES = { taskbar: TaskbarPage, launcher: LauncherPage, start: StartPage, tray: TrayPage, windows: WindowsPage, island: IslandPage, notifications: NotificationsPage, desktop: DesktopPage };
const DRAWN: Record<string, string> = { windows: "window", desktop: "shortcut" };
const draft = () => useDraft.getState().draft;

describe("a part that isn't on the theme yet", () => {
  beforeEach(() => {
    localStorage.clear();
    useDraft.getState().pick(TEMPLATES[0].metadata.id);
    act(() => useDraft.getState().edit((d) => { d.components = d.components.filter((c) => c.type === "dock" || c.type === "clock"); delete d.windows; delete d.desktop; delete d.shortcuts; }));
  });
  afterEach(cleanup);

  it.each(Object.keys(PAGES) as (keyof typeof PAGES)[])("%s: the preview tries it on without changing the theme, and Add puts exactly that on", (id) => {
    const Page = PAGES[id], before = draft();
    expect(isOff(before, id)).toBe(true);
    const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
    const part = () => container.querySelector(`figure [data-part="${DRAWN[id] ?? id}"]`);
    expect(part()).toBeTruthy();
    expect(container.querySelector(`[data-trying="${id}"]`)).toBeTruthy();
    expect(draft()).toBe(before); // only looking
    const steps = useDraft.getState().past.length;

    fireEvent.click(screen.getByRole("button", { name: "Add to my theme" }));
    expect(isOff(draft(), id)).toBe(false);
    expect(describeChange(before, draft())).toMatch(/ added$/);
    expect(describeChange(draft(), before)).toMatch(/ removed$/);
    expect(useDraft.getState().past.length).toBe(steps + 1); // one undo step
    expect(part()).toBeTruthy();
    expect(container.querySelector("[data-trying]")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add to my theme" })).toBeNull();
  });

  it("the note names the part that came, even when it pushes the clock out of the way", () => {
    const a = structuredClone(draft()), b = structuredClone(a);
    b.components.push({ ...b.components[0], id: "taskbar", type: "taskbar" } as never); // only its presence matters here
    b.components.find((c) => c.type === "clock")!.frame.y += 48;
    expect(describeChange(a, b)).toBe("Taskbar added");
    b.metadata = { ...b.metadata, id: "another-theme" }; // a whole other theme isn't "Taskbar added"
    expect(describeChange(a, b)).not.toMatch(/ added$/);
  });

  it("the fit check counts the part being tried on, and offers no fix for a part that isn't there", () => {
    act(() => useDraft.getState().edit((d) => { Object.assign(d.components.find((c) => c.type === "clock")!.frame, { anchor: "bottom-left", x: 20, y: 0 }); })); // where a taskbar would sit
    const { container } = render(<MemoryRouter><TaskbarPage /></MemoryRouter>), row = () => container.querySelector<HTMLElement>("[data-fit]");
    expect(row()?.textContent).toMatch(/overlap/);
    expect(within(row()!).queryByRole("button")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add to my theme" }));
    expect(within(row()!).queryByRole("button")).toBeTruthy(); // on the theme now: the fix is there
  });

  it("focus goes to the part's own switch when the button goes away", async () => {
    render(<MemoryRouter><LauncherPage /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Add to my theme" }));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const own = within(screen.getByRole("region", { name: "Launcher settings" })).getAllByRole("switch")[0];
    expect(document.activeElement).toBe(own);
  });
});
