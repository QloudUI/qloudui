import { createContext, useContext, type CSSProperties } from "react";
import { isTauri } from "@tauri-apps/api/core";
import files from "./example-apps/files.svg";
import browser from "./example-apps/browser.svg";
import music from "./example-apps/music.svg";
import mail from "./example-apps/mail.svg";
import photos from "./example-apps/photos.svg";
import chat from "./example-apps/chat.svg";
import notes from "./example-apps/notes.svg";
import settings from "./example-apps/settings.svg";
import calendar from "./example-apps/calendar.svg";
import maps from "./example-apps/maps.svg";
import code from "./example-apps/code.svg";
import calculator from "./example-apps/calculator.svg";

/** Where there is no computer to read apps from (the website, a shop card), docks and bars show these example apps instead of empty
 *  tiles. All drawn by us: never a real app's icon or name. */
export const EXAMPLES: [name: string, src: string][] = [["Files", files], ["Browser", browser], ["Music", music], ["Mail", mail], ["Photos", photos], ["Chat", chat], ["Notes", notes], ["Settings", settings], ["Calendar", calendar], ["Maps", maps], ["Code", code], ["Calculator", calculator]];
/** Unset: on for the website, off in the app, where your own apps are what a preview shows. */
export const SampleApps = createContext<boolean | null>(null);
export const useSamples = () => useContext(SampleApps) ?? !isTauri();
/** An example app's icon, drawn at the size the real one would have. */
export const SampleIcon = ({ i, style }: { i: number; style?: CSSProperties }) => <img src={EXAMPLES[i % EXAMPLES.length][1]} alt="" draggable={false} data-sample-app={i} style={{ width: "100%", height: "100%", objectFit: "contain", ...style }} />;
