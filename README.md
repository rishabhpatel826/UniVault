# UniVault — Academic Dashboard & Financial Assistant

UniVault is a modern, responsive college student platform that provides dynamic scholarship eligibility matching, interactive expense tracking with burn rate analysis, internship application tracking (Kanban board), and an interactive **AI Budget Advisor** powered by Google Gemini.

This repository is split into two primary components:
1. **Frontend (`/univault`)**: React (TypeScript), Vite, Tailwind CSS, Lucide icons.
2. **Backend (`/univault-backend`)**: Node.js, Express, MongoDB (Mongoose), Firebase Admin SDK, Google Gen AI SDK.

---

## Workspace Architecture

```
C:/Users/Rishabh patel/.gemini/antigravity/scratch/
├── univault/                  # React Frontend (Vite)
│   ├── src/
│   │   ├── context/
│   │   │   └── AuthContext.tsx # Firebase Web Client Context
│   │   ├── components/        # DashboardOverview, Sidebar, Matchers, Trackers
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
└── univault-backend/          # Node.js Express Backend
    ├── src/
    │   ├── config/            # Mongoose MongoDB Connection Config
    │   ├── middleware/        # Firebase Admin Token Verification Middleware
    │   ├── models/            # Mongoose Schemas (User, Expense, Scholarship, Internship)
    │   ├── controllers/       # Business & Gemini AI Logic
    │   ├── routes/            # Express Endpoints
    │   └── seed.ts            # Local Mock Database Seeder Script
    └── package.json
```

---

## Installation & Setup

### Prerequisite Configurations
Ensure you have Node.js and a running MongoDB instance locally (or a MongoDB Atlas connection string).

### 1. Backend Setup (`/univault-backend`)
1. Navigate to the backend folder:
   ```bash
   cd univault-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/univault
   GEMINI_API_KEY=your_gemini_api_key_here
   MOCK_AUTH_TOKEN=univault-secret-mock-token-998877
   FIREBASE_SERVICE_ACCOUNT_JSON=your_optional_service_account_json_string
   ```
4. Seed mock database entries (User, Scholarships, and Internships) to verify schema validations:
   ```bash
   npx ts-node src/seed.ts
   ```
5. Spin up the backend dev server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup (`/univault`)
1. Navigate to the frontend folder:
   ```bash
   cd ../univault
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file:
   ```env
   VITE_FIREBASE_API_KEY=your_apiKey
   VITE_FIREBASE_AUTH_DOMAIN=your_authDomain
   VITE_FIREBASE_PROJECT_ID=your_projectId
   VITE_FIREBASE_STORAGE_BUCKET=your_storageBucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messagingSenderId
   VITE_FIREBASE_APP_ID=your_appId
   ```
4. Start the frontend Vite dev server:
   ```bash
   npm run dev
   ```

---

## API Endpoints (`/api`)

All endpoints are protected and require a `Bearer <token>` in the `Authorization` header. You can pass the configured `MOCK_AUTH_TOKEN` value (`univault-secret-mock-token-998877`) for local debugging/offline mode if the Firebase Admin SDK credentials are unconfigured.

### 🎓 Scholarships
- `GET /api/scholarships` - Calculates eligibility matching parameters based on query arguments (`cgpa`, `income`, `category`, `gender`, `state`).

### 💰 Expenses & Budgeting
- `POST /api/expenses` - Logs a new student transaction.
- `GET /api/expenses/summary` - Returns spent metrics, balance headroom, and calendar days spent pacing burn rates.
- `GET /api/expenses/ai-advice` - Passes transactions into `gemini-2.5-flash` with system guidelines, yielding student financial tips.

### 💼 Internships
- `GET /api/internships` - Fetches active step/early programs and general tracks.
- `PUT /api/internships/:id/status` - Switches statuses on the Kanban board.
