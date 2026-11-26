import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { STORAGE_KEY } from "./lib/storage";

describe("App", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts on the intro screen and enters the first step", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /Kartına doktor gibi bak/i }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Teşhise başla" }),
    );

    expect(
      screen.getByRole("heading", { name: "Güvenliği kur" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Kart haritası")).toBeInTheDocument();

    await waitFor(() => {
      expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
    });
  });

  it("opens the glossary dialog", async () => {
    const user = userEvent.setup();
    render(<App />);

    const glossaryButtons = screen.getAllByRole("button", { name: "Sözlük" });
    await user.click(glossaryButtons[0]);

    expect(
      screen.getByRole("dialog", { name: "Anlamadığın terimi ara" }),
    ).toBeInTheDocument();
    expect(screen.getByText("VCORE")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sözlüğü kapat" }));
    expect(
      screen.queryByRole("dialog", { name: "Anlamadığın terimi ara" }),
    ).not.toBeInTheDocument();
  });
});
