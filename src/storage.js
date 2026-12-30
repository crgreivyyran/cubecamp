import { useState, useEffect } from "react";

export function useLocal(key, fallback, normalize) {
  const storageKey = "cubecamp:" + key;
  const [v, set] = useState(() => {
    try {
      // Keep existing training data available after the rename.
      const saved =
        localStorage.getItem(storageKey) ??
        localStorage.getItem("cubiqo:" + key);
      const value = JSON.parse(saved) ?? fallback;
      return normalize ? normalize(value) : value;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(v));
    } catch {
      document.body.dataset.unsaved = "true";
    }
  }, [storageKey, v]);
  return [v, set];
}

export function useChoice(key, choices, fallback = choices[0]) {
  return useLocal(key, fallback, (value) =>
    choices.includes(value) ? value : fallback,
  );
}
