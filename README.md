# Abhiram To‑Do (Next.js)

A clean, fast To‑Do web app built with **Next.js (App Router)** and **client‑side localStorage**.
No servers, no placeholders — just run and deploy. Authored by **abhiram**.

## ✨ Features
- Add, edit, delete, complete tasks
- Filters: All • Active • Completed
- Drag‑and‑drop reordering
- Persistent across reloads (localStorage)
- Keyboard friendly (Enter to add/save, Esc to cancel edit)
- 100% static export — deploy anywhere

## ▶️ Run locally
```bash
npm install
npm run dev
# open http://localhost:3000
```

## 🏗️ Build (static site)
```bash
npm run build
# static files in ./out
```

## 🌐 Deploy to Vercel (recommended)
1. Push this folder to a new GitHub repo.
2. Go to https://vercel.com/new and import the repo.
3. Build settings (only change if Vercel doesn't auto-detect):
   - **Framework**: Next.js
   - **Build Command**: `next build && next export`
   - **Output Directory**: `out`
4. Deploy. That's it.

## 🌐 Deploy to Netlify (alternative)
- **Build command**: `next build && next export`
- **Publish directory**: `out`
- Add a _redirects file (optional for clean SPA nav): not required for this app.

## 👤 Author
**abhiram**

## 📝 License
MIT
