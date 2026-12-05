import { useEffect, useState } from "react";

/** Estado persistido en localStorage. `sanitize` corrige valores antiguos o corruptos. */
export function useLocalStorage(key, initialValue, sanitize = (value) => value) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      return sanitize(JSON.parse(raw));
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (value === undefined || value === null || value === "") window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* modo privado o cuota llena: se ignora */
    }
  }, [key, value]);

  return [value, setValue];
}
