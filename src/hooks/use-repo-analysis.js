import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { MAX_RECENT_SEARCHES, STORAGE_KEYS } from "@/lib/constants.js";
import { useLocalStorage } from "@/hooks/use-local-storage.js";

const asStringArray = (value) => (Array.isArray(value) ? value.filter((v) => typeof v === "string") : []);

/**
 * Pide el análisis al backend (/api/analyze) y gestiona progreso, errores,
 * token de acceso y búsquedas recientes. El token solo vive en este navegador:
 * en memoria, o en localStorage si la persona elige guardarlo.
 */
export function useRepoAnalysis({ onLoaded }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [tokenRequest, setTokenRequest] = useState(null); // URL que necesita token
  const [recent, setRecent] = useLocalStorage(STORAGE_KEYS.recent, [], asStringArray);
  const [storedToken, setStoredToken] = useLocalStorage(STORAGE_KEYS.token, "", (v) => (typeof v === "string" ? v : ""));
  const [sessionToken, setSessionToken] = useState("");
  const token = sessionToken || storedToken;
  const timer = useRef(null);
  const busyRef = useRef(false);

  useEffect(() => () => clearInterval(timer.current), []);

  const stopProgress = () => {
    clearInterval(timer.current);
    timer.current = null;
  };

  const analyze = useCallback(
    async (rawUrl, tokenOverride) => {
      const url = (rawUrl || "").trim();
      if (!url || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      setProgress(8);
      stopProgress();
      timer.current = setInterval(() => {
        setProgress((p) => (p >= 92 ? 94 : p + Math.floor(Math.random() * 8 + 4)));
      }, 180);

      const authToken = tokenOverride !== undefined ? tokenOverride : token;
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repoUrl: url, token: authToken || undefined }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          const message = result.error || `HTTP ${response.status}`;
          if (message.includes("AUTH_REQUIRED") || message.includes("RATE_LIMITED")) {
            setTokenRequest({ url, reason: message.includes("RATE_LIMITED") ? "rate" : "auth" });
            return;
          }
          throw new Error(message);
        }
        setProgress(100);
        setRecent((prev) => [url, ...prev.filter((u) => u !== url)].slice(0, MAX_RECENT_SEARCHES));
        startTransition(() => onLoaded(result, url));
      } catch (err) {
        setError(err.message || "Error");
      } finally {
        stopProgress();
        busyRef.current = false;
        setBusy(false);
        setProgress(0);
      }
    },
    [token, onLoaded, setRecent]
  );

  const saveToken = useCallback(
    (value, persist) => {
      setSessionToken(value);
      setStoredToken(persist ? value : "");
    },
    [setStoredToken]
  );

  const deleteToken = useCallback(() => {
    setSessionToken("");
    setStoredToken("");
  }, [setStoredToken]);

  return {
    busy,
    progress,
    error,
    clearError: () => setError(null),
    analyze,
    recent,
    token,
    hasStoredToken: Boolean(storedToken),
    saveToken,
    deleteToken,
    tokenRequest,
    requestToken: (url) => setTokenRequest({ url, reason: "manual" }),
    closeTokenRequest: () => setTokenRequest(null),
  };
}
