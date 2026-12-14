import { configure } from "@testing-library/react";

// pages load on first open, and in a full parallel run compiling one can take longer than the default 1 s wait
configure({ asyncUtilTimeout: 10000 });

// tests don't scroll: a browser or jsdom that has an IntersectionObserver would never fire it, so cards would wait for ever. Without one, a card draws at once.
Object.defineProperty(globalThis, "IntersectionObserver", { value: undefined, configurable: true, writable: true });
