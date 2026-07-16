import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  window.localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => vi.useRealTimers());

function startGame() {
  fireEvent.click(screen.getByRole("button", { name: /start game/i }));
  act(() => vi.advanceTimersByTime(2200));
}

describe("app flow", () => {
  it("shows a 3, 2, 1 countdown before enabling the game", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    expect(screen.getByText("3")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(700));
    expect(screen.getByText("2")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(700));
    expect(screen.getByText("1")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(700));
    expect(screen.getByLabelText("KHRUANGBIN 입력")).not.toBeDisabled();
  });

  it("starts the speed run and exposes the first artist input", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /start game/i })).toBeInTheDocument();
    startGame();
    expect(screen.getByLabelText("KHRUANGBIN 입력")).toBeInTheDocument();
    expect(screen.getByText("더 발룬티어스")).toBeInTheDocument();
  });

  it("renders the current artist progress in the dock after input", () => {
    render(<App />);
    startGame();
    const input = screen.getByLabelText("KHRUANGBIN 입력");
    fireEvent.change(input, { target: { value: "KHR" } });
    expect(screen.getByText("LINEUP / SPEED")).toBeInTheDocument();
    expect(screen.getByText(/타\/분/)).toBeInTheDocument();
    expect(input).toHaveValue("KHR");
  });

  it("waits for Enter before moving to the next lineup", () => {
    render(<App />);
    startGame();
    const input = screen.getByLabelText("KHRUANGBIN 입력");
    fireEvent.change(input, { target: { value: "KHRUANGBIN" } });

    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByLabelText("KHRUANGBIN 입력")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Enter" });
    act(() => vi.advanceTimersByTime(220));
    expect(screen.getByLabelText("더 발룬티어스 입력")).toBeInTheDocument();
  });

  it("submits a Korean line after composition ends and Enter is pressed", () => {
    render(<App />);
    startGame();
    const firstInput = screen.getByLabelText("KHRUANGBIN 입력");
    fireEvent.change(firstInput, { target: { value: "KHRUANGBIN" } });
    fireEvent.keyDown(firstInput, { key: "Enter" });
    act(() => vi.advanceTimersByTime(220));

    const koreanInput = screen.getByLabelText("더 발룬티어스 입력");
    fireEvent.compositionStart(koreanInput);
    fireEvent.change(koreanInput, { target: { value: "더 발룬티어스" } });
    fireEvent.keyDown(koreanInput, { key: "Enter", isComposing: true });
    fireEvent.compositionEnd(koreanInput, { data: "스" });
    act(() => vi.advanceTimersByTime(220));

    expect(screen.getByLabelText("쏜애플 입력")).toBeInTheDocument();
  });

  it("accepts lowercase English input while keeping the poster casing", () => {
    render(<App />);
    startGame();
    const input = screen.getByLabelText("KHRUANGBIN 입력");
    fireEvent.change(input, { target: { value: "khr" } });

    expect(input).toHaveValue("khr");
    expect(screen.getAllByLabelText("KHRUANGBIN")[0].querySelectorAll(".artist-text__unit--typed")).toHaveLength(3);
    expect(screen.getAllByLabelText("KHRUANGBIN")[0]).toHaveTextContent("KHRUANGBIN");
  });

  it("resets the current lineup when Enter is pressed after a typo", () => {
    render(<App />);
    startGame();
    const input = screen.getByLabelText("KHRUANGBIN 입력");
    fireEvent.change(input, { target: { value: "KHRX" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(input).toHaveValue("");
    expect(screen.getByLabelText("KHRUANGBIN 입력")).toBeInTheDocument();
  });

  it("returns to the start screen when Escape is pressed", () => {
    render(<App />);
    startGame();
    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.getByRole("button", { name: /start game/i })).toBeInTheDocument();
  });

  it("keeps the first lineup input focused while typing each character", () => {
    render(<App />);
    startGame();
    const input = screen.getByLabelText("KHRUANGBIN 입력");

    for (const character of [..."KHRUANGBIN"]) {
      const currentValue = (input as HTMLInputElement).value;
      fireEvent.change(input, { target: { value: `${currentValue}${character}` } });
    }

    expect(input).toHaveValue("KHRUANGBIN");
    expect(document.activeElement).toBe(input);
  });

  it("switches to the Busan Rock Festival map before starting", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /다음 페스티벌 맵/i }));

    expect(screen.getByText("BUSAN ROCK FESTIVAL 2026")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /start game/i }));
    act(() => vi.advanceTimersByTime(2200));

    expect(screen.getByLabelText("Avenged Sevenfold 입력")).toBeInTheDocument();
    expect(screen.getByText("0 / 41")).toBeInTheDocument();
  });
});
