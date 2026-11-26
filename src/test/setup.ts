import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Node 26 exposes a lazy `localStorage` global, so Vitest's jsdom environment
// skips copying jsdom's implementation. Restore jsdom's storage for tests.
const jsdomWindow = (
  globalThis as unknown as { jsdom?: { window: Window } }
).jsdom?.window;

if (jsdomWindow?.localStorage) {
  Object.defineProperty(globalThis, "localStorage", {
    value: jsdomWindow.localStorage,
    configurable: true,
  });
}

afterEach(() => {
  cleanup();
});
