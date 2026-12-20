import "@fontsource-variable/nunito"; // the Rounded theme font, served from the app itself (OFL, see public/licenses)
// the format 3 text styles, bundled too so a theme looks the same on every PC (OFL, see public/licenses)
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/caveat";
import "@fontsource-variable/oswald";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/outfit";
// the format 9 fonts (OFL, see public/licenses)
import "@fontsource-variable/inter";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/pixelify-sans"; // the format 10 font
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { startCloudCursor } from "./cloud-cursor";
import { restWhileAway } from "./away";
import { isMac } from "./keys";
import { ownBar } from "./win-bar";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
const label = isTauri() ? getCurrentWindow().label : "main";
if (label === "dock" || label === "island" || label === "desk" || label === "launcher" || label === "start" || label === "taskbar" || label === "preview") {
  // a part's own see-through window (src-tauri/src/dock.rs): just that part, none of the app around it
  // App.css paints the page's background, and App is imported above, so the window is made see-through here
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
  import("./community").then((m) => m.startCommunity()).catch(() => {}); // who is signed in, on the website and in the app
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
