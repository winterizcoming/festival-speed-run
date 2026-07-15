import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { lineup, totalArtists } from "../data/pentaport2026";
import type { BestRecord, GameState } from "../types";
import { calculateAccuracy, calculateSpeed, compareTypedValue, normalizeTypingUnit, splitGraphemes } from "./typing";
import { loadBestRecord, saveBestRecord } from "./storage";
import { playTypingErrorSound, playTypingSound } from "./typingSound";

type Action =
  | { type: "START" }
  | { type: "COUNTDOWN_TICK"; value: 3 | 2 | 1 }
  | { type: "COUNTDOWN_COMPLETE"; now: number }
  | { type: "INPUT"; value: string; addedUnits: string[]; composing: boolean; now: number }
  | { type: "COMPOSITION"; value: boolean }
  | { type: "RETRY_CURRENT" }
  | { type: "ADVANCE"; now: number }
  | { type: "TICK"; now: number }
  | { type: "RESET"; bestRecord: BestRecord | null };

const initialState = (bestRecord: BestRecord | null): GameState => ({
  status: "idle",
  currentArtistIndex: 0,
  typedValue: "",
  isComposing: false,
  startedAt: null,
  elapsedMs: 0,
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  errorCount: 0,
  bestRecord,
  countdownValue: null,
});

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "START":
      return {
        ...initialState(state.bestRecord),
        status: "countdown",
        countdownValue: 3,
      };
    case "COUNTDOWN_TICK":
      return { ...state, countdownValue: action.value };
    case "COUNTDOWN_COMPLETE":
      return { ...state, status: "playing", countdownValue: null, startedAt: action.now };
    case "INPUT": {
      const target = lineup[state.currentArtistIndex]?.name ?? "";
      const typedUnits = splitGraphemes(action.value);
      const targetUnits = splitGraphemes(target);
      const startIndex = Math.max(0, typedUnits.length - action.addedUnits.length);
      const addedTargetUnits = targetUnits.slice(startIndex, typedUnits.length);
      const correctAdded = action.addedUnits.reduce((count, unit, index) => {
        return count + (normalizeTypingUnit(unit) === normalizeTypingUnit(addedTargetUnits[index] ?? "") ? 1 : 0);
      }, 0);
      const errorAdded = action.addedUnits.length - correctAdded;
      const startedAt = state.startedAt ?? action.now;

      return {
        ...state,
        typedValue: action.value,
        isComposing: action.composing,
        startedAt,
        totalKeystrokes: state.totalKeystrokes + (action.composing ? 0 : action.addedUnits.length),
        correctKeystrokes: state.correctKeystrokes + (action.composing ? 0 : correctAdded),
        errorCount: state.errorCount + (action.composing ? 0 : errorAdded),
      };
    }
    case "COMPOSITION":
      return { ...state, isComposing: action.value };
    case "RETRY_CURRENT":
      return { ...state, typedValue: "", isComposing: false };
    case "ADVANCE": {
      const isLastArtist = state.currentArtistIndex >= totalArtists - 1;
      if (isLastArtist) {
        const elapsedMs = state.startedAt ? Math.max(0, action.now - state.startedAt) : state.elapsedMs;
        const accuracy = calculateAccuracy(state.correctKeystrokes, state.totalKeystrokes);
        const speed = calculateSpeed(state.totalKeystrokes, elapsedMs);
        const record: BestRecord = { elapsedMs, accuracy, speed, errorCount: state.errorCount };
        const nextBest = state.bestRecord && state.bestRecord.elapsedMs <= elapsedMs ? state.bestRecord : record;
        saveBestRecord(nextBest);
        return {
          ...state,
          status: "completed",
          elapsedMs,
          bestRecord: nextBest,
        };
      }

      return {
        ...state,
        status: "playing",
        currentArtistIndex: state.currentArtistIndex + 1,
        typedValue: "",
        isComposing: false,
        elapsedMs: state.startedAt ? Math.max(0, action.now - state.startedAt) : state.elapsedMs,
      };
    }
    case "TICK":
      return state.startedAt && state.status === "playing"
        ? { ...state, elapsedMs: Math.max(0, action.now - state.startedAt) }
        : state;
    case "RESET":
      return initialState(action.bestRecord);
  }
}

export function useTypingGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState(loadBestRecord()));
  const inputRef = useRef<HTMLInputElement>(null);
  const inputValueRef = useRef("");
  const committedValueRef = useRef("");
  const completionScheduledRef = useRef(false);
  const pendingSubmitRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const countdownSteps: Array<{ delay: number; value: 2 | 1 }> = [
    { delay: 700, value: 2 },
    { delay: 1400, value: 1 },
  ];

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const resetTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (state.status === "playing") {
      const interval = window.setInterval(() => dispatch({ type: "TICK", now: Date.now() }), 50);
      return () => window.clearInterval(interval);
    }
  }, [state.status]);

  useEffect(() => {
    inputValueRef.current = state.typedValue;
    committedValueRef.current = state.typedValue;
    if (state.status === "playing") focusInput();
  }, [state.currentArtistIndex, state.status, focusInput]);

  useEffect(() => () => resetTimers(), [resetTimers]);

  const start = useCallback(() => {
    resetTimers();
    completionScheduledRef.current = false;
    pendingSubmitRef.current = false;
    inputValueRef.current = "";
    committedValueRef.current = "";
    dispatch({ type: "START" });
    countdownSteps.forEach(({ delay, value }) => {
      const timer = window.setTimeout(() => dispatch({ type: "COUNTDOWN_TICK", value }), delay);
      timersRef.current.push(timer);
    });
    const completeTimer = window.setTimeout(() => dispatch({ type: "COUNTDOWN_COMPLETE", now: Date.now() }), 2100);
    timersRef.current.push(completeTimer);
  }, [resetTimers]);

  const reset = useCallback(() => {
    resetTimers();
    completionScheduledRef.current = false;
    pendingSubmitRef.current = false;
    inputValueRef.current = "";
    committedValueRef.current = "";
    dispatch({ type: "RESET", bestRecord: loadBestRecord() });
  }, [resetTimers]);

  const retryCurrent = useCallback(() => {
    if (state.status !== "playing") return;
    resetTimers();
    completionScheduledRef.current = false;
    pendingSubmitRef.current = false;
    inputValueRef.current = "";
    committedValueRef.current = "";
    dispatch({ type: "RETRY_CURRENT" });
    window.setTimeout(focusInput, 0);
  }, [focusInput, resetTimers, state.status]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || state.status === "idle") return;
      event.preventDefault();
      reset();
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [reset, state.status]);

  const advanceAfterCompletion = useCallback(() => {
    completionScheduledRef.current = false;
    dispatch({ type: "ADVANCE", now: Date.now() });
  }, []);

  const processValue = useCallback((value: string, composing: boolean) => {
    if (state.status !== "playing" || completionScheduledRef.current) return;
    if (value === committedValueRef.current && !composing) return;
    const previous = committedValueRef.current;
    const previousUnits = splitGraphemes(previous);
    const nextUnits = splitGraphemes(value);
    const addedUnits = nextUnits.length > previousUnits.length ? nextUnits.slice(previousUnits.length) : [];
    inputValueRef.current = value;
    if (!composing) committedValueRef.current = value;
    dispatch({ type: "INPUT", value, addedUnits, composing, now: Date.now() });

    if (!composing && addedUnits.length > 0) {
      const target = lineup[state.currentArtistIndex]?.name ?? "";
      const expectedUnits = splitGraphemes(target).slice(previousUnits.length, nextUnits.length);
      let hasError = false;
      addedUnits.forEach((unit, index) => {
        const isCorrect = normalizeTypingUnit(unit) === normalizeTypingUnit(expectedUnits[index] ?? "");
        if (isCorrect) playTypingSound();
        else hasError = true;
      });
      if (hasError) playTypingErrorSound();
    }
  }, [state.currentArtistIndex, state.status]);

  const handleChange = useCallback((value: string) => processValue(value, state.isComposing), [processValue, state.isComposing]);
  const submitCurrentValue = useCallback((value: string) => {
    if (state.status !== "playing" || completionScheduledRef.current) return;
    const target = lineup[state.currentArtistIndex]?.name ?? "";
    if (!compareTypedValue(target, value).complete) {
      retryCurrent();
      return;
    }

    completionScheduledRef.current = true;
    const completionTimer = window.setTimeout(advanceAfterCompletion, 180);
    timersRef.current.push(completionTimer);
  }, [advanceAfterCompletion, retryCurrent, state.currentArtistIndex, state.status]);

  const handleSubmit = useCallback((value: string, composing: boolean) => {
    if (composing || state.isComposing) {
      pendingSubmitRef.current = true;
      return;
    }
    submitCurrentValue(value);
  }, [state.isComposing, submitCurrentValue]);

  const handleCompositionStart = useCallback(() => {
    pendingSubmitRef.current = false;
    dispatch({ type: "COMPOSITION", value: true });
  }, []);
  const handleCompositionEnd = useCallback((value: string) => {
    dispatch({ type: "COMPOSITION", value: false });
    processValue(value, false);
    if (pendingSubmitRef.current) {
      pendingSubmitRef.current = false;
      const submitTimer = window.setTimeout(() => submitCurrentValue(value), 0);
      timersRef.current.push(submitTimer);
    }
  }, [processValue, submitCurrentValue]);

  const stats = useMemo(() => ({
    accuracy: calculateAccuracy(state.correctKeystrokes, state.totalKeystrokes),
    speed: calculateSpeed(state.totalKeystrokes, state.elapsedMs),
  }), [state.correctKeystrokes, state.elapsedMs, state.totalKeystrokes]);

  return {
    state,
    stats,
    inputRef,
    focusInput,
    start,
    reset,
    retryCurrent,
    handleSubmit,
    handleChange,
    handleCompositionStart,
    handleCompositionEnd,
  };
}
