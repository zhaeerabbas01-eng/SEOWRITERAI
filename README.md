# Remix ContentForge AI

AI-powered SEO content generation platform powered by Google Gemini API with SERP-optimized articles, bulk generation, live content scoring, brand voices, rewriter, and integrations.

---

## ⚡ Fast Deploy on GitHub

Follow these steps to deploy ContentForge AI to your GitHub repository in under 2 minutes:

### 1. Initialize & Push to GitHub
```bash
# Initialize git in the project root
git init
git add .
git commit -m "feat: initial commit - ContentForge AI"
git branch -M main

# Link to your GitHub repository and push
git remote add origin https://github.com/YOUR_USERNAME/contentforge-ai.git
git push -u origin main
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` or configure them in your hosting provider (Vercel, Render, Railway, Google Cloud Run):

```env
# Required for Gemini API operations
GEMINI_API_KEY=your_gemini_api_key_here

# App URL for server endpoints and webhooks
APP_URL=http://localhost:3000
```

### 3. Run Locally or in Production

```bash
# Install dependencies
npm install

# Start development server (Port 3000)
npm run dev

# Build for production (compiles Vite client & bundled server.cjs)
npm run build

# Start production server
npm start
```

---

## 🚀 One-Click Deploy Options

| Platform | Deployment Type | Command / Config |
| :--- | :--- | :--- |
| **Vercel** | Full-stack / Static + Serverless | Connect GitHub repo, add `GEMINI_API_KEY` |
| **Render** | Node.js Web Service | Build: `npm run build`, Start: `npm start` |
| **Railway** | Docker / Node.js Container | Auto-detects `npm run build` & `npm start` |
| **Google Cloud Run** | Container Service | Automated via AI Studio or Google Cloud CLI |

---

## 💳 Official Account & Payment Information

- **Account Holder / Title**: MUHAMMAD USMAN ZAHEER
- **Account Number**: 03078748942
- **IBAN**: PK76NAYA1234503078748942
- **Bank / Provider**: NayaPay (Pakistan)

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons, Canvas Confetti
- **Backend Server**: Node.js & Express (Port 3000), esbuild CommonJS single bundle (`dist/server.cjs`)
- **AI Engine**: `@google/genai` (Gemini 3.7 Flash & 3.1 Pro)
- **CI/CD**: GitHub Actions (`.github/workflows/deploy.yml`)
