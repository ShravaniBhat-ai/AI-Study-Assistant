import React, { useState } from "react";

const overlay = {
  position: "fixed", inset: 0,
  background: "rgba(5,5,15,0.92)",
  backdropFilter: "blur(8px)",
  display: "flex", alignItems: "center", justifyContent: "center",
  zIndex: 9999,
};
const modal = {
  background: "var(--bg2)",
  border: "1px solid var(--border-active)",
  borderRadius: "20px", padding: "36px",
  width: "460px", maxWidth: "92vw",
  boxShadow: "0 0 80px var(--glow)",
};

const PROVIDERS = [
  { name: "Groq", prefix: "gsk_", label: "🆓 FREE", color: "#00d4aa", url: "https://console.groq.com", hint: "14,400 req/day free" },
  { name: "Google Gemini", prefix: "AIza", label: "🆓 FREE", color: "#00d4aa", url: "https://aistudio.google.com/apikey", hint: "1,500 req/day free" },
  { name: "OpenRouter", prefix: "sk-or-", label: "🆓 FREE", color: "#00d4aa", url: "https://openrouter.ai", hint: "Free models available" },
  { name: "Anthropic", prefix: "sk-ant-", label: "💳 Paid", color: "#ff9f43", url: "https://console.anthropic.com/settings/keys", hint: "$5 min credits" },
  { name: "OpenAI", prefix: "sk-", label: "💳 Paid", color: "#ff9f43", url: "https://platform.openai.com/api-keys", hint: "Pay per use" },
];

function detectProvider(key) {
  if (!key) return null;
  if (key.startsWith("sk-ant-")) return "Anthropic";
  if (key.startsWith("gsk_")) return "Groq";
  if (key.startsWith("sk-or-")) return "OpenRouter";
  if (key.startsWith("AIza")) return "Google Gemini";
  if (key.startsWith("sk-")) return "OpenAI";
  return null;
}

export default function ApiKeyModal({ onSave }) {
  const [key, setKey] = useState("");
  const detected = detectProvider(key);

  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={{ fontSize: "32px", marginBottom: "10px" }}>🔑</div>
        <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-bright)", marginBottom: "6px" }}>
          Enter Your AI API Key
        </div>
        <div style={{ fontSize: "12px", color: "var(--text-dim)", marginBottom: "20px", lineHeight: 1.6 }}>
          Paste any supported API key below — the app auto-detects which provider to use.
        </div>

        {/* Provider table */}
        <div style={{ marginBottom: "20px", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" }}>
          {PROVIDERS.map((p, i) => (
            <a
              key={p.name}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "9px 14px",
                background: i % 2 === 0 ? "var(--bg3)" : "var(--bg2)",
                borderBottom: i < PROVIDERS.length - 1 ? "1px solid var(--border)" : "none",
                textDecoration: "none",
                transition: "background 0.15s",
              }}
            >
              <span style={{ fontSize: "12px", color: "var(--text)", fontFamily: "var(--font-mono)" }}>
                {p.prefix}<span style={{ opacity: 0.4 }}>...</span>
              </span>
              <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>{p.name}</span>
              <span style={{ fontSize: "11px", color: p.color, fontWeight: 700 }}>{p.label}</span>
              <span style={{ fontSize: "10px", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>{p.hint} ↗</span>
            </a>
          ))}
        </div>

        <div style={{ fontSize: "10px", color: "var(--text-dim)", letterSpacing: "2px", textTransform: "uppercase", fontFamily: "var(--font-mono)", marginBottom: "8px" }}>
          Your API Key
        </div>
        <input
          style={{
            width: "100%", background: "var(--bg3)",
            border: `1px solid ${detected ? "var(--accent3)" : "var(--border-active)"}`,
            borderRadius: "10px", padding: "12px 16px",
            color: "var(--text)", fontFamily: "var(--font-mono)", fontSize: "13px",
            outline: "none", marginBottom: "6px",
          }}
          type="password"
          placeholder="Paste your API key here..."
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && key.trim() && onSave(key.trim())}
          autoFocus
        />
        {detected && (
          <div style={{ fontSize: "12px", color: "var(--accent3)", marginBottom: "14px", fontFamily: "var(--font-mono)" }}>
            ✅ Detected: {detected}
          </div>
        )}
        {!detected && key.length > 3 && (
          <div style={{ fontSize: "12px", color: "#ff9f43", marginBottom: "14px", fontFamily: "var(--font-mono)" }}>
            ⚠️ Key format not recognized
          </div>
        )}
        {(!detected || key.length <= 3) && <div style={{ marginBottom: "14px" }} />}

        <button
          style={{
            width: "100%", padding: "12px", borderRadius: "10px", border: "none",
            background: !key.trim() ? "rgba(124,111,255,0.2)" : "linear-gradient(135deg, var(--accent), var(--accent2))",
            color: "white", fontSize: "14px", fontWeight: 700,
            cursor: !key.trim() ? "not-allowed" : "pointer",
            fontFamily: "var(--font-display)",
          }}
          disabled={!key.trim()}
          onClick={() => onSave(key.trim())}
        >
          Start Studying →
        </button>
      </div>
    </div>
  );
}
