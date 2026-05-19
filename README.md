# 🧠 AI Study Assistant — Context-Aware Doubt Solver

A RAG (Retrieval-Augmented Generation) powered study platform where you upload your notes or PDFs and ask questions — getting answers grounded in **your own materials**.

---

## 🏗️ Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, plain CSS variables           |
| Backend    | Node.js + Express                       |
| AI         | Anthropic Claude (claude-opus-4-5)      |
| RAG        | Keyword-based chunking + retrieval      |
| File types | PDF, TXT, Markdown                      |

---

## 📁 Project Structure

```
ai-study-assistant/
├── backend/
│   ├── server.js          # Express API server (RAG logic)
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js                      # Main app, session management
│   │   ├── index.js                    # React entry point
│   │   ├── index.css                   # Global styles + markdown
│   │   └── components/
│   │       ├── Sidebar.js              # File upload + document list
│   │       ├── ChatArea.js             # Chat messages + input
│   │       └── ApiKeyModal.js          # API key entry modal
│   └── package.json
├── uploads/                            # Uploaded files (auto-created)
├── package.json                        # Root scripts
└── README.md
```

---

## ✅ Prerequisites

Before you start, make sure you have:

1. **Node.js v18+** — Download from https://nodejs.org
   ```bash
   node --version   # should print v18.x.x or higher
   ```

2. **npm v8+** — comes with Node.js
   ```bash
   npm --version
   ```

3. **An Anthropic API Key** — Get one at https://console.anthropic.com/settings/keys

---

## 🚀 Step-by-Step Setup

### Step 1 — Clone / Extract the project

If you downloaded a ZIP, extract it and open a terminal inside the folder:
```bash
cd ai-study-assistant
```

### Step 2 — Install backend dependencies

```bash
cd backend
npm install
cd ..
```

This installs: `express`, `multer`, `cors`, `pdf-parse`, `@anthropic-ai/sdk`, `nodemon`

### Step 3 — Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

This installs: `react`, `react-dom`, `react-scripts`, `axios`, `react-markdown`, `uuid`

### Step 4 — Start the Backend Server

Open **Terminal 1**:
```bash
cd backend
npm run dev
```

You should see:
```
🚀 AI Study Assistant backend running on http://localhost:5000
```

### Step 5 — Start the Frontend

Open **Terminal 2** (keep Terminal 1 running):
```bash
cd frontend
npm start
```

Your browser will automatically open **http://localhost:3000**

---

## 🔑 Step 6 — Enter Your API Key

When the app loads, a modal will appear asking for your **Anthropic API key**.

1. Go to https://console.anthropic.com/settings/keys
2. Create or copy a key
3. Paste it into the modal and click **"Start Studying →"**

> ✅ Your key is stored in browser `localStorage` — it never leaves your machine except to call Anthropic's API directly.

---

## 📚 How to Use

### Upload Study Materials
1. Click the **upload zone** in the left sidebar (or drag & drop files)
2. Supported formats: **PDF**, **.txt**, **.md**
3. Files are chunked into ~1500-character pieces for retrieval

### Ask Questions
1. Type a question in the chat input at the bottom
2. Press **Enter** or click the send button
3. The AI will search your uploaded materials and answer based on them
4. Source documents are shown below each answer

### Quick Actions
Click the suggestion chips that appear on a fresh chat:
- "Summarize the key concepts"
- "Give me a quiz on this material"
- etc.

---

## 🔧 Configuration

### Change the backend port
Create a `.env` file in the `backend/` folder:
```env
PORT=5001
```

Then update the proxy in `frontend/package.json`:
```json
"proxy": "http://localhost:5001"
```

---

## 🧪 How RAG Works (Under the Hood)

1. **Chunking**: Uploaded text is split into ~1500-character chunks with 200-character overlap
2. **Storage**: Chunks are stored in-memory keyed by session ID
3. **Retrieval**: On each question, TF-IDF-style keyword matching scores all chunks
4. **Augmentation**: Top 5 most relevant chunks are injected into Claude's system prompt
5. **Generation**: Claude answers using only the provided context

> 💡 For production, replace the in-memory store with **Pinecone**, **Chroma**, or **pgvector** + use embedding-based semantic search for better retrieval.

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm install` fails | Run `npm install --legacy-peer-deps` |
| Port 5000 already in use | Change `PORT` in `backend/.env` |
| Port 3000 already in use | React will ask to use 3001 — say yes |
| PDF not parsing | Ensure the PDF has selectable text (not scanned image) |
| API key error | Double-check key at console.anthropic.com |
| CORS error | Make sure backend is running on port 5000 |
| `pdf-parse` install error | Run `npm install pdf-parse --legacy-peer-deps` in backend/ |

---

## 🔄 Quick Restart Commands

```bash
# Kill everything and restart fresh
# Terminal 1 (backend):
cd backend && npm run dev

# Terminal 2 (frontend):
cd frontend && npm start
```

---

## 🚢 Production Build

To build the frontend for production:
```bash
cd frontend
npm run build
```

Then serve the `frontend/build/` folder with any static file server, and deploy `backend/` to your Node.js host (Render, Railway, Fly.io, etc.).

---

## 📄 License

MIT — build, learn, share!
