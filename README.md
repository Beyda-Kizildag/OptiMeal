<h1 align="center">🥗 OptiMeal</h1>

<p align="center">
  <b>AI-powered personalized nutrition assistant for people with chronic conditions and food intolerances</b><br/>
  Web app · Mobile app · NestJS backend · RAG with pgvector
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/pgvector-336791?style=flat-square&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square&logo=langchain&logoColor=white"/>
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/Flutter-02569B?style=flat-square&logo=flutter&logoColor=white"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white"/>
</p>

---

## 📖 About

Generic diet apps give the same advice to everyone. For someone with **celiac disease, diabetes or a lactose
intolerance**, a "healthy" suggestion can still be unsafe.

**OptiMeal** builds a health profile for each user (chronic conditions, intolerances, body metrics) and uses it to
personalize every AI answer. The assistant is grounded in a **nutrition knowledge base** through
**Retrieval-Augmented Generation (RAG)**, so suggestions are based on stored nutrition facts rather than the model's
memory alone.

The project is a monorepo with three apps that share one backend:

| App | Stack | Purpose |
|---|---|---|
| `backend/` | NestJS, TypeORM, PostgreSQL + pgvector, LangChain, Gemini | REST API, authentication, health profiles, AI chat and recipes |
| `frontend-web/` | React, Vite, TypeScript, Tailwind CSS | Landing page, onboarding, dashboard, recipes, badges, settings |
| `frontend_mobile/` | Flutter | Login, registration flow, AI chat, profile, local notifications |

---

## ✨ Features

- 🔐 **Authentication**: register, login, password change and account deletion; passwords hashed with bcrypt, JWT-protected endpoints
- 🩺 **Health profile**: age, height, weight, chronic conditions, intolerances and past illnesses collected through an onboarding flow
- 🤖 **AI nutrition assistant**: chat that takes the user's health profile and conversation history into account and never suggests foods that are unsafe for their conditions
- 📚 **RAG knowledge base**: nutrition documents stored as vector embeddings in PostgreSQL (pgvector) and retrieved for each question
- 🍲 **Personalized recipe generator**: the AI returns a structured recipe (title, time, tags, description) that is safe for the user's profile, in Turkish or English
- 💬 **Chat history**: conversations are stored per user and can be cleared
- 🏅 **Gamification**: badges page and dashboard
- 🌍 **Multi-language**: Turkish / English on the web app
- 📱 **Mobile notifications**: local reminder notifications on the Flutter app

---

## 📸 Screenshots

| Web – Dashboard | Web – Recipes | Mobile – AI Chat |
|---|---|---|
| ![Dashboard](docs/screenshots/web-dashboard.png) | ![Recipes](docs/screenshots/web-recipes.png) | ![Chat](docs/screenshots/mobile_chat.jpeg) |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    W[React Web App] -->|REST + JWT| B[NestJS Backend]
    M[Flutter Mobile App] -->|REST + JWT| B
    B --> A[Auth Module]
    B --> H[Health Module]
    B --> AI[AI Module]
    A --> DB[(PostgreSQL)]
    H --> DB
    AI -->|similarity search| V[(pgvector<br/>nutrition_knowledge)]
    AI -->|prompt + context| G[Gemini 2.5 Flash]
    AI -->|embeddings| E[Gemini Embeddings]
```

### How the AI assistant answers a question

1. The user sends a message from the web or mobile app.
2. The backend loads the user's **health profile** and **chat history** from PostgreSQL.
3. The question is embedded and the most relevant documents are retrieved from the **pgvector** knowledge base.
4. A LangChain pipeline combines profile, history, retrieved context and the question into a prompt with safety rules
   (for example: never suggest gluten to a user with celiac disease).
5. **Gemini** generates the answer, which is saved to the chat history and returned to the client.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- Docker (for PostgreSQL + pgvector)
- Flutter SDK (only for the mobile app)
- A Google Gemini API key ([Google AI Studio](https://aistudio.google.com/))

### 1. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL with the pgvector extension on port `5432`.

### 2. Run the backend

```bash
cd backend
cp .env.example .env      # then fill in the values below
npm install
npm run start:dev         # http://localhost:3000
```

Tables are created automatically on first start.

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (required) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | PostgreSQL connection (defaults match `docker-compose.yml`) |
| `JWT_SECRET` | Token signing key (required). Generate with `openssl rand -hex 32` |
| `ADMIN_API_KEY` | Key for adding knowledge base documents. If empty, that endpoint is disabled |

### 3. Run the web app

```bash
cd frontend-web
npm install
npm run dev               # http://localhost:5173
```

### 4. Run the mobile app

```bash
cd frontend_mobile
flutter pub get
flutter run
```

The backend address is set in `lib/core/constants/api_constants.dart`
(`10.0.2.2:3000` for the Android emulator, your computer's local IP for a physical device).

### 5. Add knowledge base documents

```bash
curl -X POST http://localhost:3000/ai/documents \
  -H "Content-Type: application/json" \
  -H "x-admin-key: <ADMIN_API_KEY>" \
  -d '{"content": "Buckwheat and quinoa are naturally gluten-free grains...", "metadata": {"topic": "celiac"}}'
```

---

## 🔌 API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | – | Create an account |
| `POST` | `/auth/login` | – | Log in and receive a JWT |
| `PUT` | `/auth/password` | JWT | Change password |
| `GET` / `PUT` | `/auth/preferences` | JWT | Read / update user preferences |
| `DELETE` | `/auth/account` | JWT | Delete account |
| `POST` / `GET` | `/health/profile` | JWT | Create / read health profile |
| `GET` | `/health/diseases` | – | List of supported conditions |
| `POST` | `/ai/chat` | JWT | Ask the AI assistant |
| `GET` / `DELETE` | `/ai/chat/history` | JWT | Read / clear chat history |
| `GET` | `/ai/recipe?lang=tr\|en` | JWT | Generate a personalized recipe |
| `POST` | `/ai/documents` | Admin key | Add a document to the knowledge base |

---

## 📁 Project Structure

```
OptiMeal/
├── backend/                 # NestJS REST API
│   └── src/
│       ├── auth/            # Users, JWT, login / register
│       ├── health/          # Health profiles
│       └── ai/              # RAG pipeline, chat, recipes
├── frontend-web/            # React + Vite + Tailwind
│   └── src/app/
│       ├── pages/           # Landing, Onboarding, Dashboard, Recipes, Badges, Settings
│       ├── components/
│       └── context/         # Auth and language state
├── frontend_mobile/         # Flutter app
│   └── lib/
│       ├── core/            # API constants, theme, notifications
│       └── presentation/    # Login, registration, home, chat, profile
└── docker-compose.yml       # PostgreSQL + pgvector
```

---

## 🛡️ Security Notes

- Secrets (API keys, JWT secret) are read only from `.env`, which is git-ignored. The app refuses to start without `JWT_SECRET`.
- Request bodies are validated with DTOs; unknown fields are stripped.
- Users can only access and delete their own data.
- Knowledge base writes are protected by a separate admin key.

---

## 🗺️ Roadmap

- [ ] Unit and e2e tests for auth and AI modules
- [ ] Seed script for the nutrition knowledge base
- [ ] Cloud deployment (AWS) with a live demo
- [ ] Database migrations instead of `synchronize: true`

---

## ⚠️ Disclaimer

OptiMeal is a student project for learning purposes. It does not provide medical advice; users should consult a
healthcare professional for dietary decisions.

---

## 👩‍💻 Author

**Beyda Kızıldağ**, Software Engineering, Fırat University
[GitHub](https://github.com/Beyda-Kizildag) · [LinkedIn](https://www.linkedin.com/in/beyda-k%C4%B1z%C4%B1lda%C4%9F)

UI components from [shadcn/ui](https://ui.shadcn.com/) (MIT). Photos from [Unsplash](https://unsplash.com).
