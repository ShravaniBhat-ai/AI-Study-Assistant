import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import ApiKeyModal from "./components/ApiKeyModal";

const appShellStyle = {
  display: "flex",
  height: "100vh",
  overflow: "hidden",
  position: "relative",
  background: "var(--bg)",
};

const SESSION_KEY = "study_session_id";
const API_KEY_STORAGE = "anthropic_api_key";

export default function App() {
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const id = uuidv4();
    localStorage.setItem(SESSION_KEY, id);
    return id;
  });

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || "");
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "👋 Welcome to your AI Study Assistant! Upload your notes or PDFs in the sidebar, then ask me anything about them. I'll answer based on your own materials.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!apiKey) setShowKeyModal(true);
  }, [apiKey]);

  const handleSaveKey = (key) => {
    setApiKey(key);
    localStorage.setItem(API_KEY_STORAGE, key);
    setShowKeyModal(false);
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch(`/api/documents/${sessionId}`);
      const data = await res.json();
      setDocuments(data.documents || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchDocuments(); }, [sessionId]);

  const handleAsk = async (question) => {
    if (!question.trim() || loading) return;

    const userMsg = { role: "user", content: question, timestamp: new Date().toISOString() };
    const history = messages
      .filter(m => m.role !== "assistant" || messages.indexOf(m) > 0)
      .map(m => ({ role: m.role, content: m.content }));

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({ question, sessionId, conversationHistory: history }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources,
          hasContext: data.hasContext,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: `❌ Error: ${err.message}`, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (files) => {
    const formData = new FormData();
    files.forEach(f => formData.append("files", f));
    formData.append("sessionId", sessionId);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      await fetchDocuments();
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: `✅ Uploaded ${data.uploaded.length} file(s): ${data.uploaded.map(u => `**${u.filename}**`).join(", ")}. I've indexed ${data.uploaded.reduce((a, u) => a + u.chunks, 0)} text chunks. Ask me anything!`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      alert("Upload error: " + err.message);
    }
  };

  const handleDelete = async (filename) => {
    await fetch(`/api/documents/${sessionId}/${encodeURIComponent(filename)}`, { method: "DELETE" });
    await fetchDocuments();
  };

  return (
    <div style={appShellStyle}>
      {showKeyModal && <ApiKeyModal onSave={handleSaveKey} />}
      <Sidebar
        documents={documents}
        onUpload={handleUpload}
        onDelete={handleDelete}
        onChangeKey={() => setShowKeyModal(true)}
        apiKey={apiKey}
      />
      <ChatArea
        messages={messages}
        loading={loading}
        onAsk={handleAsk}
        hasDocuments={documents.length > 0}
      />
    </div>
  );
}
