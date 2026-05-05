import React from "react";
import "./VoiceBar.css";

const STATUS_TEXT = {
  idle:       "Tap mic to speak your question",
  listening:  "Listening… speak now",
  processing: "Processing your speech…",
  error:      "Try again",
};

function VoiceBar({
  micSupported, ttsSupported,
  isListening, isSpeaking,
  voiceEnabled, transcript,
  micError, micStatus,
  onMicClick, onStopSpeaking,
  onToggleVoice, onClearError,
}) {
  if (!micSupported && !ttsSupported) return null;

  const statusText = transcript
    ? `"${transcript}"`
    : STATUS_TEXT[micStatus] || STATUS_TEXT.idle;

  return (
    <div className="voice-bar">

      {/* ── Left: Mic ── */}
      {micSupported && (
        <div className="voice-left">

          {/* Mic button */}
          <button
            className={`mic-btn ${isListening ? "listening" : ""}`}
            onClick={onMicClick}
            title={isListening ? "Stop listening" : "Click and speak your question"}
          >
            {isListening ? (
              /* Stop icon */
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <rect x="5" y="5" width="14" height="14" rx="2"/>
              </svg>
            ) : (
              /* Mic icon */
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                <line x1="12" y1="19" x2="12" y2="23"/>
                <line x1="8"  y1="23" x2="16" y2="23"/>
              </svg>
            )}
          </button>

          {/* Status / transcript */}
          <span className={`voice-status ${isListening ? "active" : ""} ${micStatus === "processing" ? "processing" : ""}`}>
            {statusText}
          </span>

          {/* Animated waves while listening */}
          {isListening && (
            <div className="voice-waves" aria-hidden="true">
              <span/><span/><span/><span/><span/>
            </div>
          )}

          {/* Processing spinner */}
          {micStatus === "processing" && !isListening && (
            <div className="voice-spinner" aria-hidden="true"/>
          )}
        </div>
      )}

      {/* ── Right: TTS controls ── */}
      {ttsSupported && (
        <div className="voice-right">

          {/* Speaking indicator + stop */}
          {isSpeaking && (
            <>
              <div className="speaking-indicator" aria-hidden="true">
                <span/><span/><span/>
              </div>
              <button className="tts-stop-btn" onClick={onStopSpeaking} title="Stop speaking">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="4" width="16" height="16" rx="2"/>
                </svg>
                Stop
              </button>
            </>
          )}

          {/* TTS toggle */}
          <button
            className={`tts-toggle ${voiceEnabled ? "on" : "off"}`}
            onClick={onToggleVoice}
            title={voiceEnabled
              ? "Voice responses ON — click to turn off"
              : "Voice responses OFF — click to turn on (AI will read answers aloud)"}
          >
            {voiceEnabled ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.2"
                strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                <line x1="23" y1="9"  x2="17" y2="15"/>
                <line x1="17" y1="9"  x2="23" y2="15"/>
              </svg>
            )}
            <span>{voiceEnabled ? "Voice On" : "Voice Off"}</span>
          </button>
        </div>
      )}

      {/* ── Error banner ── */}
      {micError && (
        <div className="voice-error-bar">
          <span>⚠️ {micError}</span>
          <button className="voice-error-dismiss" onClick={onClearError} title="Dismiss">✕</button>
        </div>
      )}
    </div>
  );
}

export default VoiceBar;
