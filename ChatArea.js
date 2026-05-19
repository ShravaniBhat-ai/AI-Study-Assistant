import React, { useRef, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const styles = {
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    position: "relative",
    zIndex: 1,
    overflow: "hidden",
  },
  topBar: {
    padding: "16px 24px",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "rgba(10,10,20,0.8)",
    backdropFilter: "blur(10px)",
  },
  topTitle: {
    fontWeight: 700,
    fontSize: "16px",
    color: "var(--text-bright)",
  },
  topHint: {
    fontSize: "12px",
    color: "var(--text-dim)",
    fontFamily: "var(--font-mono)",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  msgWrap: (role) => ({
    display: "flex",
    justifyContent: role === "user" ? "flex-end" : "flex-start",
    alignItems: "flex-start",
    gap: "10px",
  }),
  avatar: (role) => ({
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    flexShrink: 0,
    background: role === "user"
      ? "linear-gradient(135deg, var(--accent2), var(--accent))"
      : "linear-gradient(135deg, var(--accent3), var(--accent))",
    order: role === "user" ? 1 : 0,
  }),
  bubble: (role) => ({
    maxWidth: "72%",
    padding: "12px 16px",
    borderRadius: role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
    background: role === "user"
      ? "linear-gradient(135deg, rgba(124,111,255,0.3), rgba(255,107,157,0.2))"
      : "var(--bg3)",
    border: `1px solid ${role === "user" ? "var(--border-active)" : "var(--border)"}`,
    fontSize: "14px",
    lineHeight: "1.6",
    color: "var(--text)",
  }),
  sources: {
    marginTop: "8px",
    display: "flex",
    flexWrap: "wrap",
    gap: "4px",
  },
  sourceTag: {
    fontSize: "10px",
    fontFamily: "var(--font-mono)",
    padding: "2px 8px",
    borderRadius: "20px",
    background: "rgba(0,212,170,0.1)",
    border: "1px solid rgba(0,212,170,0.3)",
    color: "var(--accent3)",
  },
  inputArea: {
    padding: "16px 24px",
    borderTop: "1px solid var(--border)",
    background: "rgba(10,10,20,0.9)",
    backdropFilter: "blur(10px)",
  },
  inputRow: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-end",
  },
  textarea: {
    flex: 1,
    background: "var(--bg3)",
    border: "1px solid var(--border)",
    borderRadius: "12px",
    padding: "12px 16px",
    color: "var(--text)",
    fontFamily: "var(--font-display)",
    fontSize: "14px",
    resize: "none",
    outline: "none",
    minHeight: "48px",
    maxHeight: "150px",
    lineHeight: "1.5",
    transition: "border-color 0.2s",
  },
  sendBtn: (disabled) => ({
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    border: "none",
    background: disabled
      ? "rgba(124,111,255,0.2)"
      : "linear-gradient(135deg, var(--accent), var(--accent2))",
    color: "white",
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.2s",
  }),
  typingDot: {
    display: "inline-block",
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "var(--accent)",
    margin: "0 2px",
    animation: "blink 1.4s infinite both",
  },
  emptyState: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    color: "var(--text-dim)",
    textAlign: "center",
    padding: "40px",
  },
  suggestChips: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    justifyContent: "center",
    marginTop: "8px",
  },
  chip: {
    padding: "8px 14px",
    borderRadius: "20px",
    border: "1px solid var(--border-active)",
    background: "rgba(124,111,255,0.05)",
    color: "var(--accent)",
    fontSize: "12px",
    cursor: "pointer",
    fontFamily: "var(--font-mono)",
    transition: "all 0.2s",
  },
};

const SUGGESTIONS = [
  "Summarize the key concepts",
  "What are the main topics covered?",
  "Give me a quiz on this material",
  "Explain the most important points",
];

function TypingIndicator() {
  return (
    <div style={styles.msgWrap("assistant")}>
      <div style={styles.avatar("assistant")}>🤖</div>
      <div style={styles.bubble("assistant")}>
        <style>{`@keyframes blink { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }`}</style>
        {[0, 0.2, 0.4].map((delay, i) => (
          <span key={i} style={{ ...styles.typingDot, animationDelay: `${delay}s` }} />
        ))}
      </div>
    </div>
  );
}

export default function ChatArea({ messages, loading, onAsk, hasDocuments }) {
  const [input, setInput] = useState("");
  const bottomRef = useRef();
  const textareaRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const submit = () => {
    if (input.trim() && !loading) {
      onAsk(input.trim());
      setInput("");
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <main style={styles.chatArea}>
      <div style={styles.topBar}>
        <div style={styles.topTitle}>Chat with your notes</div>
        <div style={styles.topHint}>
          {hasDocuments ? "📚 Documents loaded · RAG active" : "⚠️ No documents — answering from general knowledge"}
        </div>
      </div>

      <div style={styles.messages}>
        {messages.map((msg, i) => (
          <div key={i} style={styles.msgWrap(msg.role)}>
            <div style={styles.avatar(msg.role)}>{msg.role === "user" ? "👤" : "🤖"}</div>
            <div style={styles.bubble(msg.role)}>
              {msg.role === "assistant" ? (
                <>
                  <div className="answer-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div style={styles.sources}>
                      {msg.sources.map((s) => (
                        <span key={s} style={styles.sourceTag}>📄 {s}</span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {loading && <TypingIndicator />}

        {messages.length === 1 && !loading && (
          <div style={styles.suggestChips}>
            {SUGGESTIONS.map((s) => (
              <span
                key={s}
                style={styles.chip}
                onClick={() => onAsk(s)}
              >
                {s}
              </span>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div style={styles.inputArea}>
        <div style={styles.inputRow}>
          <textarea
            ref={textareaRef}
            style={styles.textarea}
            placeholder={hasDocuments ? "Ask a question about your materials..." : "Ask anything..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 150) + "px";
            }}
          />
          <button
            style={styles.sendBtn(!input.trim() || loading)}
            onClick={submit}
            disabled={!input.trim() || loading}
          >
            {loading ? "⏳" : "➤"}
          </button>
        </div>
      </div>
    </main>
  );
}
