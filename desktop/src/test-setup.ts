import { configure } from "@testing-library/react";
import { vi } from "vitest";

// pages load on first open, and in a full parallel run (CI runners, or a PC doing other work) compiling one can take well over the default 1 s wait
configure({ asyncUtilTimeout: 30000 });

// tests don't scroll: a browser or jsdom that has an IntersectionObserver would never fire it, so cards would wait for ever. Without one, a card draws at once.
Object.defineProperty(globalThis, "IntersectionObserver", { value: undefined, configurable: true, writable: true });

// vi.waitFor gives up after 1 s unless told otherwise: the same slow first open as above, so it waits as long as the Testing Library helpers do
const waitFor = vi.waitFor.bind(vi);
vi.waitFor = ((cb, o) => waitFor(cb, typeof o === "number" ? o : { timeout: 30000, ...o })) as typeof vi.waitFor;
