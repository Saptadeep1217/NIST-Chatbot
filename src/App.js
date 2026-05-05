import React, { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";
import nistLogo        from "./nist-logo.png";
import ChatMessage, { formatText } from "./components/ChatMessage";
import TypingIndicator from "./components/TypingIndicator";
import ApiBanner       from "./components/ApiBanner";
import WelcomeScreen   from "./components/WelcomeScreen";
import VoiceBar        from "./components/VoiceBar";
import { useVoice }    from "./hooks/useVoice";
import { SYSTEM_PROMPT, QUICK_CHIPS, WELCOME_CARDS } from "./constants";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage  from "./auth/LoginPage";
import Dashboard  from "./dashboard/Dashboard";

// ── All 22 Official Indian Languages ──
export const INDIAN_LANGUAGES = [
  { code:"en",   name:"English",   native:"English"      },
  { code:"hi",   name:"Hindi",     native:"हिन्दी"         },
  { code:"bn",   name:"Bengali",   native:"বাংলা"          },
  { code:"te",   name:"Telugu",    native:"తెలుగు"         },
  { code:"mr",   name:"Marathi",   native:"मराठी"           },
  { code:"ta",   name:"Tamil",     native:"தமிழ்"           },
  { code:"gu",   name:"Gujarati",  native:"ગુજરાતી"         },
  { code:"kn",   name:"Kannada",   native:"ಕನ್ನಡ"           },
  { code:"ml",   name:"Malayalam", native:"മലയാളം"          },
  { code:"pa",   name:"Punjabi",   native:"ਪੰਜਾਬੀ"          },
  { code:"or",   name:"Odia",      native:"ଓଡ଼ିଆ"           },
  { code:"as",   name:"Assamese",  native:"অসমীয়া"          },
  { code:"ur",   name:"Urdu",      native:"اردو"            },
  { code:"mai",  name:"Maithili",  native:"मैथिली"           },
  { code:"sat",  name:"Santali",   native:"ᱥᱟᱱᱛᱟᱲᱤ"        },
  { code:"ks",   name:"Kashmiri",  native:"कॉशुर"            },
  { code:"ne",   name:"Nepali",    native:"नेपाली"           },
  { code:"sd",   name:"Sindhi",    native:"سنڌي"            },
  { code:"kok",  name:"Konkani",   native:"कोंकणी"           },
  { code:"doi",  name:"Dogri",     native:"डोगरी"            },
  { code:"mni",  name:"Meitei",    native:"মেইতেই"           },
  { code:"bodo", name:"Bodo",      native:"बड़ो"             },
];

// ── Build personalized prompt ──
function buildPrompt(embeddedUser, language) {
  const langInstr = language && language.code !== "en"
    ? `\n\nLANGUAGE INSTRUCTION: The student selected "${language.name}" (${language.native}). Respond ENTIRELY in ${language.name}.`
    : "";
  if (!embeddedUser) return SYSTEM_PROMPT + langInstr;
  const attLines  = (embeddedUser.attendance || []).map(a => {
    const pct = a.total > 0 ? Math.round((a.attended / a.total) * 100) : 0;
    return `- ${a.subject} (${a.code}): ${a.attended}/${a.total} = ${pct}%${pct < 75 ? " [WARNING]" : " [OK]"}`;
  }).join("\n");
  const markLines = (embeddedUser.marks || []).map(m =>
    `- ${m.subject}: Mid=${m.mid}, End=${m.end}, Total=${m.total}/${m.max} (${m.grade})`
  ).join("\n");
  return `${SYSTEM_PROMPT}
================================================================
STUDENT CONTEXT
================================================================
Name: ${embeddedUser.name}
Roll: ${embeddedUser.rollNo}
Branch: ${embeddedUser.branch}
Year: ${embeddedUser.year} | Semester: ${embeddedUser.semester} | Section: ${embeddedUser.section}
CGPA: ${embeddedUser.cgpa}
Email: ${embeddedUser.email}

ATTENDANCE:
${attLines || "No data"}

MARKS:
${markLines || "No data"}

RULES:
- Address student as "${embeddedUser.name.split(" ")[0]}"
- Use above data for personalized answers
- Warn about attendance below 75%
- Give branch-specific advice for ${embeddedUser.branch}
${langInstr}`;
}

// ═══════════════════════════════════════════════════════
//  ChatApp
// ═══════════════════════════════════════════════════════
export function ChatApp({ embeddedUser }) {
  const [messages,     setMessages]     = useState([]);
  const [input,        setInput]        = useState("");
  const [loading,      setLoading]      = useState(false);
  const [history,      setHistory]      = useState([]);
  const [ollamaStatus, setOllamaStatus] = useState("checking");
  const [language,     setLanguage]     = useState(INDIAN_LANGUAGES[0]);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [streamText,   setStreamText]   = useState("");

  const chatRef  = useRef(null);
  const taRef    = useRef(null);
  const langRef  = useRef(null);
  const abortRef = useRef(null);

  // ── Voice hook ──
  const voice = useVoice(language);

  // Wire voice result → send message
  useEffect(() => {
    voice.onVoiceResult((transcript) => {
      if (transcript.trim()) {
        sendMsg(transcript.trim());
      }
    });
  }, [voice]);  // eslint-disable-line

  // ── Ollama check ──
  useEffect(() => { checkOllama(); }, []);

  const checkOllama = async () => {
    setOllamaStatus("checking");
    try {
      const res = await fetch("http://localhost:11434/api/tags");
      setOllamaStatus(res.ok ? "online" : "offline");
    } catch { setOllamaStatus("offline"); }
  };

  // ── Auto scroll ──
  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading, streamText]);

  // ── Close lang menu on outside click ──
  useEffect(() => {
    const h = e => { if (langRef.current && !langRef.current.contains(e.target)) setShowLangMenu(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const getTime = () => new Date().toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });

  // ── Stop generation ──
  const stopGeneration = () => {
    if (abortRef.current) abortRef.current.abort();
    if (streamText) {
      setMessages(prev => [...prev, { role:"ai", text:streamText, time:getTime(), lang:language.code }]);
      setHistory(prev  => [...prev, { role:"assistant", content:streamText }]);
    }
    setStreamText("");
    setLoading(false);
  };

  // ── Core send function ──
  const sendMsg = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
    setShowLangMenu(false);

    const newHistory = [...history, { role:"user", content:msg }];
    setHistory(newHistory);
    setMessages(prev => [...prev, { role:"user", text:msg, time:getTime(), lang:language.code }]);
    setLoading(true);
    setStreamText("");

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    const systemPrompt = buildPrompt(embeddedUser, language);

    try {
      const res = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          model: "llama3.2",
          messages: [{ role:"system", content:systemPrompt }, ...newHistory],
          stream: true,
          options: { temperature:0.7, num_predict:1024 },
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   full    = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value, { stream:true }).split("\n").filter(l => l.trim());
        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.message?.content) { full += json.message.content; setStreamText(full); }
          } catch {}
        }
      }

      setStreamText("");
      const reply = full || "Got an empty response. Please try again.";
      setMessages(prev => [...prev, { role:"ai", text:reply, time:getTime(), lang:language.code }]);
      setHistory(prev  => [...prev, { role:"assistant", content:reply }]);
      setOllamaStatus("online");
      // ── Speak the reply if TTS is on ──
      voice.speak(reply);

    } catch (err) {
      setStreamText("");
      if (err.name === "AbortError") { setLoading(false); return; }

      // Fallback non-streaming
      try {
        const r2 = await fetch("http://localhost:11434/api/chat", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({
            model:"llama3.2",
            messages:[{ role:"system", content:systemPrompt }, ...newHistory],
            stream:false,
          }),
        });
        const d = await r2.json();
        if (d.message?.content) {
          const reply = d.message.content;
          setMessages(prev => [...prev, { role:"ai", text:reply, time:getTime(), lang:language.code }]);
          setHistory(prev  => [...prev, { role:"assistant", content:reply }]);
          setOllamaStatus("online");
          voice.speak(reply);
        } else throw new Error("empty");
      } catch {
        const errMsg = `⚠️ **Cannot connect to Ollama.**\n\nPlease make sure:\n- Ollama is installed from ollama.com\n- Open CMD and run: **ollama serve**\n- Click the **Retry** button above`;
        setMessages(prev => [...prev, { role:"ai", text:errMsg, time:getTime() }]);
        setHistory(prev  => prev.slice(0,-1));
        setOllamaStatus("offline");
      }
    }
    setLoading(false);
  }, [input, history, loading, embeddedUser, language, voice]);

  const handleKeyDown    = e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } };
  const handleInputChange = e => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 130) + "px";
  };

  // Mic button: toggle listening
  const handleMicClick = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening();
    }
  };

  return (
    <div className="app">

      {/* ── Header ── */}
      <header className="header">
        <div className="header-logo">
          <img src={nistLogo} alt="NIST" className="header-logo-img" />
        </div>
        <div className="header-info">
          <h1>NIST University Assistant</h1>
          {embeddedUser && (
            <p className="header-greeting">
              👋 Hello, {embeddedUser.name.split(" ")[0]}! · {embeddedUser.semester} · {embeddedUser.branch.split(" ").slice(0,2).join(" ")}
            </p>
          )}
        </div>

        {/* Language Selector */}
        <div className="lang-selector" ref={langRef}>
          <button className="lang-btn" onClick={() => setShowLangMenu(v => !v)} title="Select Language">
            <span className="lang-flag">🌐</span>
            <span className="lang-native">{language.native}</span>
            <span className="lang-arrow">{showLangMenu ? "▲" : "▼"}</span>
          </button>
          {showLangMenu && (
            <div className="lang-menu">
              <div className="lang-menu-header">🇮🇳 Select Language</div>
              <div className="lang-menu-list">
                {INDIAN_LANGUAGES.map(lang => (
                  <button key={lang.code}
                    className={`lang-option ${language.code === lang.code ? "active" : ""}`}
                    onClick={() => { setLanguage(lang); setShowLangMenu(false); }}>
                    <span className="lo-native">{lang.native}</span>
                    <span className="lo-name">{lang.name}</span>
                    {language.code === lang.code && <span className="lo-check">✓</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Ollama status banner */}
      <ApiBanner ollamaStatus={ollamaStatus} onRetry={checkOllama} />

      {/* Active language bar */}
      {language.code !== "en" && (
        <div className="lang-active-bar">
          <span>🌐 Responding in <strong>{language.name} — {language.native}</strong></span>
          <button className="lang-reset" onClick={() => setLanguage(INDIAN_LANGUAGES[0])}>Switch to English</button>
        </div>
      )}

      {/* ── VOICE BAR ── */}
      <VoiceBar
        micSupported   = {voice.micSupported}
        ttsSupported   = {voice.ttsSupported}
        isListening    = {voice.isListening}
        isSpeaking     = {voice.isSpeaking}
        voiceEnabled   = {voice.voiceEnabled}
        transcript     = {voice.transcript}
        micError       = {voice.micError}
        micStatus      = {voice.micStatus}
        onMicClick     = {handleMicClick}
        onStopSpeaking = {voice.stopSpeaking}
        onToggleVoice  = {voice.toggleVoice}
        onClearError   = {voice.clearError}
      />

      {/* Quick Chips */}
      <div className="chips-bar">
        {QUICK_CHIPS.map(chip => (
          <button key={chip.label} className="chip" onClick={() => sendMsg(chip.query)}>
            {chip.label}
          </button>
        ))}
        {embeddedUser && (
          <>
            <button className="chip chip-personal" onClick={() => sendMsg("What is my current attendance status in all subjects?")}>📊 My Attendance</button>
            <button className="chip chip-personal" onClick={() => sendMsg("Show me my marks and grades this semester")}>📝 My Marks</button>
            <button className="chip chip-personal" onClick={() => sendMsg(`Give career advice for ${embeddedUser.branch} students with CGPA ${embeddedUser.cgpa}`)}>💡 Career Advice</button>
          </>
        )}
      </div>

      {/* Chat window */}
      <div className="chat-window" ref={chatRef}>
        {messages.length === 0 && (
          <WelcomeScreen cards={WELCOME_CARDS} onCardClick={q => sendMsg(q)} user={embeddedUser} language={language} />
        )}
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} text={msg.text} time={msg.time} lang={msg.lang} />
        ))}
        {loading && streamText && (
          <div className="message ai">
            <div className="message-avatar">
              <img src={nistLogo} alt="NIST" className="avatar-logo-img" />
            </div>
            <div className="message-content">
              <div className="message-bubble streaming-bubble"
                dangerouslySetInnerHTML={{ __html: formatText(streamText) + '<span class="cursor-blink">▋</span>' }}
              />
            </div>
          </div>
        )}
        {loading && !streamText && <TypingIndicator />}
      </div>

      {/* Input bar */}
      <div className="input-bar">
        <textarea ref={taRef} className="input-textarea" rows={1}
          placeholder={
            voice.isListening
              ? "🎤 Listening… speak your question"
              : language.code !== "en"
              ? `Ask in ${language.name} (${language.native})…`
              : embeddedUser
              ? `Ask anything, ${embeddedUser.name.split(" ")[0]}… or tap 🎤 to speak`
              : "Ask anything about NIST University… or tap 🎤 to speak"
          }
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        {loading ? (
          <button className="send-btn stop-btn" onClick={stopGeneration} title="Stop generating">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>
          </button>
        ) : (
          <button className="send-btn" onClick={() => sendMsg()} disabled={!input.trim()} title="Send">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        )}
      </div>

      <p className="footer-hint">
        <span>NIST University</span> · 22 Indian Languages · 🎤 Voice Input · 🔊 Voice Output
      </p>
    </div>
  );
}

// ── Root Router ──
function AppRouter() {
  const { user } = useAuth();
  return user ? <Dashboard /> : <LoginPage />;
}

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

export default App;
