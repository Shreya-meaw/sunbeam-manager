import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "./LanguageContext";

const STORAGE_KEY = "traana_lang";

const Probe = () => {
  const { lang } = useLanguage();
  return <div data-testid="lang">{lang}</div>;
};

const renderProbe = () =>
  render(
    <LanguageProvider>
      <Probe />
    </LanguageProvider>
  );

const fireStorage = (newValue: string | null, key: string | null = STORAGE_KEY) => {
  act(() => {
    window.dispatchEvent(
      new StorageEvent("storage", {
        key,
        newValue,
        oldValue: window.localStorage.getItem(STORAGE_KEY),
        storageArea: window.localStorage,
      })
    );
  });
};

describe("LanguageContext cross-tab sync", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it("hydrates from localStorage on first render", () => {
    window.localStorage.setItem(STORAGE_KEY, "hi");
    renderProbe();
    expect(screen.getByTestId("lang").textContent).toBe("hi");
  });

  it("updates when another tab writes a new language", () => {
    renderProbe();
    expect(screen.getByTestId("lang").textContent).toBe("en");
    fireStorage("hi");
    expect(screen.getByTestId("lang").textContent).toBe("hi");
  });

  it("falls back to en when another tab removes the key", () => {
    window.localStorage.setItem(STORAGE_KEY, "hi");
    renderProbe();
    expect(screen.getByTestId("lang").textContent).toBe("hi");
    fireStorage(null);
    expect(screen.getByTestId("lang").textContent).toBe("en");
  });

  it("ignores storage events for unrelated keys", () => {
    window.localStorage.setItem(STORAGE_KEY, "hi");
    renderProbe();
    fireStorage("en", "some-other-key");
    expect(screen.getByTestId("lang").textContent).toBe("hi");
  });

  it("ignores invalid language values from other tabs", () => {
    renderProbe();
    fireStorage("fr");
    expect(screen.getByTestId("lang").textContent).toBe("en");
  });
});
