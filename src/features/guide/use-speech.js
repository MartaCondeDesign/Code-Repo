import { useCallback, useEffect, useRef, useState } from "react";

function pickVoice(persona, lang) {
  const voices = window.speechSynthesis?.getVoices() || [];
  const locale = lang === "es" ? "es" : "en";
  const local = voices.filter((v) => v.lang.toLowerCase().startsWith(locale));
  const preferred =
    persona === "alex"
      ? lang === "es" ? ["lucía", "lucia", "mónica", "monica", "paulina", "helena", "laura"] : ["samantha", "victoria", "karen", "ava", "moira", "fiona"]
      : lang === "es" ? ["diego", "pablo", "enrique", "jorge"] : ["aaron", "daniel", "fred", "tom", "arthur", "alex"];
  return (
    preferred.map((name) => local.find((v) => v.name.toLowerCase().includes(name))).find(Boolean) ||
    local[persona === "alex" ? 0 : Math.min(1, local.length - 1)] ||
    voices[0] ||
    null
  );
}

/** Lectura en voz alta con la Web Speech API del navegador. */
export function useSpeech(lang) {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;
  const [speaking, setSpeaking] = useState(false);
  const [persona, setPersona] = useState("alex");
  const onEndRef = useRef(null);

  useEffect(() => () => supported && window.speechSynthesis.cancel(), [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    onEndRef.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text, onEnd) => {
      if (!supported || !text) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "es" ? "es-ES" : "en-US";
      utterance.voice = pickVoice(persona, lang);
      utterance.rate = 0.96;
      onEndRef.current = onEnd || null;
      utterance.onend = () => {
        setSpeaking(false);
        const cb = onEndRef.current;
        onEndRef.current = null;
        cb?.();
      };
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    },
    [supported, lang, persona]
  );

  const changePersona = useCallback((value) => {
    stop();
    setPersona(value);
  }, [stop]);

  return { supported, speaking, persona, setPersona: changePersona, speak, stop };
}
