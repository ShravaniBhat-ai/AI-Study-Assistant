import React, { useRef, useState } from "react";

const styles = {
  sidebar: {
    width: "280px",
    minWidth: "280px",
    background: "var(--bg2)",
    borderRight: "1px solid var(--border)",
    display: "flex",
    flexDirection: "column",
    padding: "0",
    position: "relative",
    zIndex: 1,
  },
  header: {
    padding: "24px 20px 16px",
    borderBottom: "1px solid var(--border)",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "4px",
  },
  logoIcon: {
    width: "32px",
    height: "32px",
    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },
  logoText: {
    fontFamily: "var(--font-display)",
    fontWeight: 800,
    fontSize: "16px",
    color: "var(--text-bright)",
    letterSpacing: "-0.3px",
  },
  tagline: {
    fontSize: "11px",
    color: "var(--text-dim)",
    fontFamily: "var(--font-mono)",
  },
  section: {
    padding: "16px 20px",
    flex: 1,
    overflowY: "auto",
  },
  sectionTitle: {
    fontSize: "10px",
    fontFamily: "var(--font-mono)",
    color: "var(--text-dim)",
    letterSpacing: "2px",
    textTransform: "uppercase",
    marginBottom: "12px",
  },
  uploadZone: {
    border: "2px dashed var(--border-active)",
    borderRadius: "12px",
    padding: "20px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: "rgba(124,111,255,0.03)",
    marginBottom: "16px",
  },
  uploadIcon: { fontSize: "24px", marginBottom: "8px" },
  uploadText: { fontSize: "13px", color: "var(--text-dim)", lineHeight: "1.5" },
  uploadBold: { color: "var(--accent)", fontWeight: 600 },
  docItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 12px",
    borderRadius: "8px",
    background: "var(--bg3)",
    border: "1px solid var(--border)",
    marginBottom: "8px",
    gap: "8px",
  },
  docInfo: { flex: 1, minWidth: 0 },
  docName: {
    fontSize: "12px",
    color: "var(--text)",
    fontWeight: 600,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  docMeta: { fontSize: "10px", color: "var(--text-dim)", fontFamily: "var(--font-mono)" },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "var(--text-dim)",
    cursor: "pointer",
    padding: "4px",
    borderRadius: "4px",
    fontSize: "14px",
    flexShrink: 0,
  },
  footer: {
    padding: "16px 20px",
    borderTop: "1px solid var(--border)",
  },
  keyBtn: {
    width: "100%",
    padding: "8px",
    background: "rgba(124,111,255,0.1)",
    border: "1px solid var(--border-active)",
    borderRadius: "8px",
    color: "var(--accent)",
    cursor: "pointer",
    fontSize: "12px",
    fontFamily: "var(--font-mono)",
    transition: "all 0.2s",
  },
  emptyNote: {
    fontSize: "12px",
    color: "var(--text-dim)",
    textAlign: "center",
    padding: "20px 0",
    fontFamily: "var(--font-mono)",
  },
};

export default function Sidebar({ documents, onUpload, onDelete, onChangeKey, apiKey }) {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    const arr = Array.from(files).filter(
      (f) => f.type === "application/pdf" || f.type === "text/plain" || f.name.endsWith(".md")
    );
    if (arr.length) onUpload(arr);
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🧠</div>
          <span style={styles.logoText}>StudyAI</span>
        </div>
        <div style={styles.tagline}>Context-Aware Doubt Solver</div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>Your Materials</div>

        <div
          style={{
            ...styles.uploadZone,
            borderColor: dragging ? "var(--accent)" : undefined,
            background: dragging ? "rgba(124,111,255,0.08)" : undefined,
          }}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
        >
          <div style={styles.uploadIcon}>📎</div>
          <div style={styles.uploadText}>
            <span style={styles.uploadBold}>Click to upload</span> or drag & drop
            <br />PDF, TXT, or MD files
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md"
            style={{ display: "none" }}
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {documents.length === 0 ? (
          <div style={styles.emptyNote}>No documents yet</div>
        ) : (
          documents.map((doc) => (
            <div key={doc.filename} style={styles.docItem}>
              <div style={styles.docInfo}>
                <div style={styles.docName} title={doc.filename}>
                  📄 {doc.filename}
                </div>
                <div style={styles.docMeta}>{doc.chunks} chunks</div>
              </div>
              <button
                style={styles.deleteBtn}
                onClick={() => onDelete(doc.filename)}
                title="Remove document"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      <div style={styles.footer}>
        <button style={styles.keyBtn} onClick={onChangeKey}>
          🔑 {apiKey ? "Change API Key" : "Set API Key"}
        </button>
      </div>
    </aside>
  );
}
