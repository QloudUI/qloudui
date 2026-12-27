import "./fonts";
import "./glass.js"; // how the glass buttons move
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { startCloudCursor } from "./cloud-cursor";
import { restWhileAway } from "./away";
import { idle } from "./calm";
import { isMac } from "./keys";
import { actNative, noBrowserMenu } from "./native";
import { ownBar } from "./win-bar";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
const label = isTauri() ? getCurrentWindow().label : "main";
if (label === "dock" || label === "island" || label === "desk" || label === "launcher" || label === "start" || label === "taskbar" || label === "preview") {
  // a part's own see-through window (src-tauri/src/dock.rs): just that part, none of the app around it
  // App.css paints the page's background, and App is imported above, so the window is made see-through here
  noBrowserMenu();
  document.documentElement.style.background = document.body.style.background = "transparent";
  const page = label === "dock" ? import("./dock-window").then((m) => m.DockWindow)
    : label === "launcher" ? import("./launcher-window").then((m) => m.LauncherWindow)
    : label === "start" ? import("./start-window").then((m) => m.StartWindow)
    : label === "preview" ? import("./preview-window").then((m) => m.PreviewWindow)
    : label === "taskbar" ? import("./taskbar-window").then((m) => m.TaskbarWindow)
    : import("./part-windows").then((m) => (label === "island" ? m.IslandWindow : m.DeskWindow));
  page.then((Page) => root.render(<React.StrictMode><Page /></React.StrictMode>));
} else {
  document.documentElement.classList.toggle("own-bars", !isMac()); // App.css, the scrollbars
  document.documentElement.classList.toggle("own-frame", ownBar()); // App.css, the top bar
  if (isTauri()) actNative();
  restWhileAway();
  startCloudCursor(); // the main window only: the dock, island and desk windows keep the real pointer
  if (isTauri()) {
    // a theme file Windows opened the app with goes straight to Apply to this PC; the dock, island, clock and widgets you applied last come back
    import("./apply-here").then((m) => m.goIfOpened()).catch(() => {});
    // a developer's build started with VITE_DEV_APPLY=<premium theme>: apply it on launch (src/dev-apply.ts)
    if (import.meta.env.DEV && import.meta.env.VITE_DEV_APPLY) import("./dev-apply").then((m) => m.devApply(String(import.meta.env.VITE_DEV_APPLY))).catch(() => {});
    import("./my-apps").then((m) => m.readMyApps()).catch(() => {}); // your apps, for the docks the previews draw
    import("./desk-prefs").then((m) => m.tellAside()).catch(() => {});
    // the taskbar first: the dock and the other parts measure the room it leaves
    const putUp = () => import("./taskbar-window").then((m) => m.restoreBar()).catch(() => {}).finally(() => {
      // the dock first: on a Mac, Apple's Dock gives its room back only then, and the parts are measured in what's left
      import("./dock-window").then((m) => m.restoreDock()).catch(() => {}).finally(() => import("./part-windows").then((m) => m.restoreParts()).catch(() => {}));
    });
    putUp();
    // the screens changed (resolution, scale, a monitor) or Explorer started again: the same steps measure everything afresh (src-tauri/src/taskbar.rs, RELAY)
    import("@tauri-apps/api/event").then((m) => m.listen("screens-changed", putUp)).catch(() => {});
  }
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
  idle(() => { import("./community").then((m) => m.startCommunity()).catch(() => {}); }); // who is signed in, on the website and in the app; the page comes first
}
