const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["application/pdf", "text/plain", "text/markdown"];
    if (allowed.includes(file.mimetype) || file.originalname.endsWith(".md")) cb(null, true);
    else cb(new Error("Only PDF, TXT, and MD files are allowed"));
  },
});

const documentStore = new Map();

// ── Helpers ──────────────────────────────────────────────────────────────────

function chunkText(text, size = 1500, overlap = 200) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, Math.min(start + size, text.length)));
    start += size - overlap;
  }
  return chunks;
}

function simpleRetrieve(query, chunks, topK = 5) {
  const queryWords = new Set(query.toLowerCase().split(/\W+/).filter(Boolean));
  return chunks
    .map((chunk) => {
      const words = chunk.toLowerCase().split(/\W+/).filter(Boolean);
      const score = words.filter((w) => queryWords.has(w)).length / Math.sqrt(queryWords.size * words.length + 1);
      return { chunk, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((s) => s.chunk);
}

async function extractText(filePath, mimetype) {
  const buffer = fs.readFileSync(filePath);
  if (mimetype === "application/pdf") return (await pdfParse(buffer)).text;
  return buffer.toString("utf-8");
}

// ── API Key Detection ─────────────────────────────────────────────────────────

function detectProvider(apiKey) {
  if (!apiKey) return null;
  if (apiKey.startsWith("sk-ant-"))   return "anthropic";
  if (apiKey.startsWith("gsk_"))      return "groq";
  if (apiKey.startsWith("sk-or-"))    return "openrouter";
  if (apiKey.startsWith("AIza"))      return "gemini";
  if (apiKey.startsWith("sk-"))       return "openai";
  return "unknown";
}

// ── Unified AI Call ───────────────────────────────────────────────────────────

async function callAI(apiKey, systemPrompt, messages) {
  const provider = detectProvider(apiKey);
  console.log(`Using provider: ${provider}`);

  // ── Anthropic ──
  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-haiku-20240307",
        max_tokens: 1500,
        system: systemPrompt,
        messages,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
    return data.content[0].text;
  }

  // ── Groq ──
  if (provider === "groq") {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1500,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
    return data.choices[0].message.content;
  }

  // ── OpenAI ──
  if (provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 1500,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
    return data.choices[0].message.content;
  }

  // ── OpenRouter ──
  if (provider === "openrouter") {
    const freeModels = [
      "meta-llama/llama-3.2-3b-instruct:free",
      "meta-llama/llama-3.1-8b-instruct:free",
      "google/gemma-2-9b-it:free",
      "qwen/qwen-2-7b-instruct:free",
      "microsoft/phi-3-mini-128k-instruct:free",
    ];
    let lastError = "";
    for (const model of freeModels) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
            "HTTP-Referer": "http://localhost:3000",
          },
          body: JSON.stringify({
            model,
            max_tokens: 1500,
            messages: [{ role: "system", content: systemPrompt }, ...messages],
          }),
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          lastError = data.error?.message || JSON.stringify(data);
          console.log(`OpenRouter model ${model} failed: ${lastError}`);
          continue;
        }
        console.log(`OpenRouter: using model ${model}`);
        return data.choices[0].message.content;
      } catch (e) {
        lastError = e.message;
        continue;
      }
    }
    throw new Error(`All OpenRouter free models failed. Last error: ${lastError}`);
  }

  // ── Google Gemini ──
  if (provider === "gemini") {
    const geminiMessages = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: geminiMessages,
          generationConfig: { maxOutputTokens: 1500 },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || JSON.stringify(data));
    return data.candidates[0].content.parts[0].text;
  }

  throw new Error(
    `Unknown API key format. Supported: Anthropic (sk-ant-...), Groq (gsk_...), OpenAI (sk-...), Gemini (AIza...), OpenRouter (sk-or-...)`
  );
}

// ── Routes ────────────────────────────────────────────────────────────────────

app.post("/api/upload", upload.array("files", 10), async (req, res) => {
  try {
    const sessionId = req.body.sessionId || "default";
    if (!documentStore.has(sessionId)) documentStore.set(sessionId, []);
    const results = [];
    for (const file of req.files) {
      const text = await extractText(file.path, file.mimetype);
      const chunks = chunkText(text);
      documentStore.get(sessionId).push({ filename: file.originalname, chunks, uploadedAt: new Date().toISOString() });
      results.push({ filename: file.originalname, chunks: chunks.length, size: file.size });
    }
    res.json({ success: true, uploaded: results, totalDocs: documentStore.get(sessionId).length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/documents/:sessionId", (req, res) => {
  const docs = documentStore.get(req.params.sessionId) || [];
  res.json({ documents: docs.map((d) => ({ filename: d.filename, chunks: d.chunks.length, uploadedAt: d.uploadedAt })) });
});

app.delete("/api/documents/:sessionId/:filename", (req, res) => {
  const docs = documentStore.get(req.params.sessionId) || [];
  documentStore.set(req.params.sessionId, docs.filter((d) => d.filename !== req.params.filename));
  res.json({ success: true });
});

app.post("/api/ask", async (req, res) => {
  try {
    const { question, sessionId = "default", conversationHistory = [] } = req.body;
    if (!question) return res.status(400).json({ error: "Question is required" });

    const apiKey = req.headers["x-api-key"];
    if (!apiKey) return res.status(400).json({ error: "API key required" });

    const provider = detectProvider(apiKey);
    if (provider === "unknown") {
      return res.status(400).json({
        error: "Unrecognized API key format. Supported: Anthropic (sk-ant-...), Groq (gsk_...), OpenAI (sk-...), Gemini (AIza...), OpenRouter (sk-or-...)"
      });
    }

    const docs = documentStore.get(sessionId) || [];
    let context = "", sources = [];

    if (docs.length > 0) {
      const allChunks = docs.flatMap((d) => d.chunks.map((c) => ({ text: c, filename: d.filename })));
      const relevant = simpleRetrieve(question, allChunks.map((c) => c.text));
      const withSource = relevant.map((chunk) => allChunks.find((c) => c.text === chunk) || { text: chunk, filename: "unknown" });
      sources = [...new Set(withSource.map((r) => r.filename))];
      context = withSource.map((r) => `[Source: ${r.filename}]\n${r.text}`).join("\n\n---\n\n");
    }

    const systemPrompt = docs.length > 0
      ? `You are an intelligent study assistant. Answer ONLY from the provided study materials. If not found, say so and offer a brief general explanation.\nBe clear and structured. Use bullet points when helpful. Cite source documents.\n\nSTUDY MATERIALS:\n${context}`
      : `You are an intelligent study assistant. No materials uploaded yet. Answer generally and encourage uploading notes or PDFs.`;

    const messages = conversationHistory
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));
    messages.push({ role: "user", content: question });

    const answer = await callAI(apiKey, systemPrompt, messages);
    res.json({ answer, sources, hasContext: docs.length > 0, provider });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Detect which provider a key belongs to
app.post("/api/detect-provider", (req, res) => {
  const apiKey = req.headers["x-api-key"];
  const provider = detectProvider(apiKey);
  res.json({ provider });
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`🚀 AI Study Assistant backend running on http://localhost:${PORT}`));