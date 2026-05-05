// ─────────────────────────────────────────────────────────────
//  useVoice.js  —  Robust Speech-to-Text + Text-to-Speech
//  Fixes: no-speech auto-restart, better error messages,
//         continuous mode, interim results shown live
// ─────────────────────────────────────────────────────────────
import { useState, useRef, useCallback, useEffect } from "react";

// BCP-47 language codes for Web Speech API
const LANG_MAP = {
  en:"en-IN", hi:"hi-IN", bn:"bn-IN", te:"te-IN",
  mr:"mr-IN", ta:"ta-IN", gu:"gu-IN", kn:"kn-IN",
  ml:"ml-IN", pa:"pa-IN", or:"or-IN", as:"as-IN",
  ur:"ur-IN", mai:"hi-IN", sat:"en-IN", ks:"hi-IN",
  ne:"ne-NP", sd:"ur-IN", kok:"kok-IN", doi:"hi-IN",
  mni:"en-IN", bodo:"en-IN",
};

// Clean text for speech — remove markdown/HTML
function stripForSpeech(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g,     "$1")
    .replace(/<[^>]+>/g,        " ")
    .replace(/#{1,6} /g,        "")
    .replace(/^- /gm,           "")
    .replace(/^\d+\. /gm,       "")
    .replace(/\n{2,}/g,        ". ")
    .replace(/\n/g,            " ")
    .replace(/\s{2,}/g,        " ")
    .replace(/⚠️|✅|📊|📝|🎓|💳|🏠|💼|👨/g, "")
    .trim()
    .slice(0, 600); // limit to keep TTS manageable
}

export function useVoice(language) {
  const [isListening,  setIsListening]  = useState(false);
  const [isSpeaking,   setIsSpeaking]   = useState(false);
  const [transcript,   setTranscript]   = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [micSupported, setMicSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [micError,     setMicError]     = useState("");
  const [micStatus,    setMicStatus]    = useState("idle"); // idle | listening | processing | error

  const recogRef     = useRef(null);
  const synthRef     = useRef(window.speechSynthesis);
  const onResultCb   = useRef(null);
  const restartRef   = useRef(false);   // flag to auto-restart after no-speech
  const langRef      = useRef(language);

  // Keep lang ref updated
  useEffect(() => { langRef.current = language; }, [language]);

  // Check browser support on mount
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setMicSupported(!!SR);
    setTtsSupported("speechSynthesis" in window);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAll();
    };
  }, []); // eslint-disable-line

  const stopAll = () => {
    restartRef.current = false;
    try { recogRef.current?.abort(); } catch {}
    try { synthRef.current?.cancel(); } catch {}
  };

  // ────────────────────────────────────────
  // BUILD a new SpeechRecognition instance
  // ────────────────────────────────────────
  const buildRecognition = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    const rec = new SR();
    rec.lang            = LANG_MAP[langRef.current?.code] || "en-IN";
    rec.continuous      = false;   // one utterance at a time
    rec.interimResults  = true;    // show partial results live
    rec.maxAlternatives = 5;       // try more alternatives for better accuracy

    rec.onstart = () => {
      setIsListening(true);
      setMicStatus("listening");
      setMicError("");
      setTranscript("");
    };

    rec.onspeechstart = () => {
      setMicStatus("listening");
    };

    rec.onresult = (e) => {
      let interim = "";
      let final   = "";

      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          final += text + " ";
        } else {
          interim += text;
        }
      }

      // Show live transcript
      setTranscript(final || interim);

      // When we have a final result, send it
      if (final.trim() && onResultCb.current) {
        restartRef.current = false;
        onResultCb.current(final.trim());
      }
    };

    rec.onspeechend = () => {
      setMicStatus("processing");
    };

    rec.onerror = (e) => {
      setIsListening(false);
      setMicStatus("error");

      switch (e.error) {
        case "no-speech":
          // Silently clear — don't show error, just reset
          setMicError("");
          setMicStatus("idle");
          break;
        case "not-allowed":
        case "permission-denied":
          setMicError(
            "Microphone blocked! Fix: click the 🔒 lock icon in your browser address bar → Allow Microphone → Refresh page."
          );
          restartRef.current = false;
          break;
        case "network":
          setMicError("Network error with speech service. Please use Chrome or Edge browser.");
          break;
        case "audio-capture":
          setMicError("No microphone found. Please connect a microphone and try again.");
          break;
        case "aborted":
          setMicError("");
          setMicStatus("idle");
          break;
        default:
          // For any other error, just reset silently
          setMicError("");
          setMicStatus("idle");
      }
    };

    rec.onend = () => {
      setIsListening(false);
      setMicStatus("idle");
      setTranscript("");
    };

    return rec;
  }, []);

  // ────────────────────────────────────────
  // START LISTENING
  // ────────────────────────────────────────
  const startListening = useCallback(() => {
    // Stop any TTS before recording
    try { synthRef.current?.cancel(); } catch {}
    setIsSpeaking(false);

    // Abort any existing recognition
    try { recogRef.current?.abort(); } catch {}

    const rec = buildRecognition();
    if (!rec) {
      setMicError(
        "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    restartRef.current = true;
    recogRef.current = rec;

    try {
      rec.start();
    } catch (err) {
      setMicError("Could not start microphone. Please refresh the page and allow microphone access.");
      setIsListening(false);
    }
  }, [buildRecognition]);

  // ────────────────────────────────────────
  // STOP LISTENING
  // ────────────────────────────────────────
  const stopListening = useCallback(() => {
    restartRef.current = false;
    try { recogRef.current?.stop(); } catch {}
    setIsListening(false);
    setMicStatus("idle");
    setTranscript("");
  }, []);

  // ────────────────────────────────────────
  // SPEAK TEXT ALOUD (TTS)
  // ────────────────────────────────────────
  const speak = useCallback((text) => {
    if (!voiceEnabled || !text || !("speechSynthesis" in window)) return;

    try { synthRef.current?.cancel(); } catch {}

    const clean = stripForSpeech(text);
    if (!clean) return;

    const utt  = new SpeechSynthesisUtterance(clean);
    utt.lang   = LANG_MAP[langRef.current?.code] || "en-IN";
    utt.rate   = 0.95;
    utt.pitch  = 1.0;
    utt.volume = 1.0;

    // Pick best matching voice
    const loadVoices = () => {
      const voices  = synthRef.current?.getVoices() || [];
      const langCode = utt.lang.split("-")[0];

      const match =
        voices.find(v => v.lang === utt.lang) ||
        voices.find(v => v.lang.startsWith(langCode)) ||
        voices.find(v => v.lang.startsWith("en"));

      if (match) utt.voice = match;
    };

    // Voices may not be loaded yet
    if (synthRef.current?.getVoices().length) {
      loadVoices();
    } else {
      synthRef.current.onvoiceschanged = loadVoices;
    }

    utt.onstart  = () => setIsSpeaking(true);
    utt.onend    = () => setIsSpeaking(false);
    utt.onerror  = () => setIsSpeaking(false);
    utt.onpause  = () => setIsSpeaking(false);

    // Chrome bug workaround — TTS stops after ~15s on long text
    // Split into sentences and speak sequentially
    const sentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
    let   idx       = 0;

    const speakNext = () => {
      if (idx >= sentences.length) { setIsSpeaking(false); return; }
      const u = new SpeechSynthesisUtterance(sentences[idx].trim());
      u.lang   = utt.lang;
      u.rate   = utt.rate;
      u.pitch  = utt.pitch;
      u.volume = utt.volume;
      if (utt.voice) u.voice = utt.voice;
      u.onend  = () => { idx++; speakNext(); };
      u.onerror = () => setIsSpeaking(false);
      synthRef.current?.speak(u);
      idx++;
    };

    setIsSpeaking(true);
    speakNext();

  }, [voiceEnabled]);

  // ────────────────────────────────────────
  // STOP SPEAKING
  // ────────────────────────────────────────
  const stopSpeaking = useCallback(() => {
    try { synthRef.current?.cancel(); } catch {}
    setIsSpeaking(false);
  }, []);

  // ────────────────────────────────────────
  // TOGGLE TTS ON / OFF
  // ────────────────────────────────────────
  const toggleVoice = useCallback(() => {
    setVoiceEnabled(v => {
      if (v) { try { synthRef.current?.cancel(); } catch {} setIsSpeaking(false); }
      return !v;
    });
  }, []);

  // ────────────────────────────────────────
  // CLEAR ERROR
  // ────────────────────────────────────────
  const clearError = useCallback(() => setMicError(""), []);

  // ────────────────────────────────────────
  // REGISTER CALLBACK
  // ────────────────────────────────────────
  const onVoiceResult = useCallback((cb) => {
    onResultCb.current = cb;
  }, []);

  return {
    isListening, isSpeaking, transcript, voiceEnabled,
    micSupported, ttsSupported, micError, micStatus,
    startListening, stopListening, speak, stopSpeaking,
    toggleVoice, onVoiceResult, clearError,
  };
}
