// ─────────────────────────────────────────────────────────────
//  useVoice.js
//  Custom React hook for:
//    • Speech-to-Text  (Web Speech API — SpeechRecognition)
//    • Text-to-Speech  (Web Speech API — SpeechSynthesis)
//  Works in Chrome, Edge, Safari (partial), Firefox (partial)
// ─────────────────────────────────────────────────────────────
import { useState, useRef, useCallback, useEffect } from "react";

// Map NIST language codes → BCP-47 tags used by Web Speech API
const LANG_MAP = {
  en:   "en-IN",
  hi:   "hi-IN",
  bn:   "bn-IN",
  te:   "te-IN",
  mr:   "mr-IN",
  ta:   "ta-IN",
  gu:   "gu-IN",
  kn:   "kn-IN",
  ml:   "ml-IN",
  pa:   "pa-IN",
  or:   "or-IN",
  as:   "as-IN",
  ur:   "ur-IN",
  mai:  "hi-IN",   // fallback → Hindi
  sat:  "en-IN",   // fallback → English
  ks:   "hi-IN",
  ne:   "ne-NP",
  sd:   "ur-IN",
  kok:  "kok-IN",
  doi:  "hi-IN",
  mni:  "en-IN",
  bodo: "en-IN",
};

// Strip markdown / HTML tags for cleaner speech output
function stripForSpeech(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g,     "$1")
    .replace(/<[^>]+>/g,        " ")
    .replace(/#{1,3} /g,        "")
    .replace(/- /g,             "")
    .replace(/\n{2,}/g,        ". ")
    .replace(/\n/g,            " ")
    .replace(/\s{2,}/g,        " ")
    .trim();
}

export function useVoice(language) {
  // ── State ──
  const [isListening,  setIsListening]  = useState(false);
  const [isSpeaking,   setIsSpeaking]   = useState(false);
  const [transcript,   setTranscript]   = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(false);  // TTS on/off
  const [micSupported, setMicSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [micError,     setMicError]     = useState("");

  const recogRef  = useRef(null);
  const synthRef  = useRef(window.speechSynthesis);
  const onResultCb = useRef(null);   // caller registers callback here

  // ── Check browser support ──
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setMicSupported(!!SR);
    setTtsSupported(!!window.speechSynthesis);
  }, []);

  // ── Stop everything on unmount ──
  useEffect(() => {
  const synth = synthRef.current; // store in variable

  return () => {
    if (synth) {
      synth.cancel();
    }
  };
}, []);

  // ── START listening ──
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMicError("Speech recognition not supported in this browser."); return; }

    // Stop any ongoing TTS before listening
    if (synthRef.current) synthRef.current.cancel();

    const rec = new SR();
    rec.lang            = LANG_MAP[language?.code] || "en-IN";
    rec.continuous      = false;
    rec.interimResults  = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      setIsListening(true);
      setTranscript("");
      setMicError("");
    };

    rec.onresult = (e) => {
      let interim = "";
      let final   = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(final || interim);
      if (final && onResultCb.current) {
        onResultCb.current(final.trim());
      }
    };

    rec.onerror = (e) => {
      setIsListening(false);
      if (e.error === "not-allowed" || e.error === "permission-denied") {
        setMicError("Microphone permission denied. Please allow microphone access in your browser.");
      } else if (e.error === "no-speech") {
        setMicError("No speech detected. Please try again.");
      } else {
        setMicError(`Voice error: ${e.error}`);
      }
    };

    rec.onend = () => {
      setIsListening(false);
      setTranscript("");
    };

    recogRef.current = rec;
    rec.start();
  }, [language]);

  // ── STOP listening ──
  const stopListening = useCallback(() => {
    if (recogRef.current) {
      recogRef.current.stop();
    }
    setIsListening(false);
  }, []);

  // ── SPEAK text aloud ──
  const speak = useCallback((text) => {
    if (!synthRef.current || !voiceEnabled || !text) return;

    // Cancel any current speech
    synthRef.current.cancel();

    const clean = stripForSpeech(text);
    if (!clean) return;

    const utt  = new SpeechSynthesisUtterance(clean);
    utt.lang   = LANG_MAP[language?.code] || "en-IN";
    utt.rate   = 1.0;
    utt.pitch  = 1.0;
    utt.volume = 1.0;

    // Pick a suitable voice if available
    const voices = synthRef.current.getVoices();
    const match  = voices.find(v => v.lang.startsWith(utt.lang.split("-")[0]))
                || voices.find(v => v.lang.startsWith("en"));
    if (match) utt.voice = match;

    utt.onstart = () => setIsSpeaking(true);
    utt.onend   = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utt);
  }, [voiceEnabled, language]);

  // ── STOP speaking ──
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) synthRef.current.cancel();
    setIsSpeaking(false);
  }, []);

  // ── Toggle TTS on/off ──
  const toggleVoice = useCallback(() => {
    setVoiceEnabled(v => {
      if (v) synthRef.current?.cancel();   // stop if turning off
      return !v;
    });
  }, []);

  // ── Register callback for when final transcript is ready ──
  const onVoiceResult = useCallback((cb) => {
    onResultCb.current = cb;
  }, []);

  return {
    // state
    isListening,
    isSpeaking,
    transcript,
    voiceEnabled,
    micSupported,
    ttsSupported,
    micError,
    // actions
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    toggleVoice,
    onVoiceResult,
  };
}
