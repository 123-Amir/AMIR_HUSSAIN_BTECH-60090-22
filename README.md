# 🚀 Kanban Board - Full-Stack Task Management System

A modern, responsive Kanban board application built with **React + TypeScript + Vite** (frontend) and **Node.js + Express + Prisma** (backend). Users can authenticate, manage tasks, and collaborate with drag-and-drop functionality.

---

## ✨ Features

**Authentication & User Management:**
- Sign up, login, logout, and delete account
- Edit profile name and email
- JWT-based authentication with secure token storage

**Task Management:**
- Create, read, update, and delete tasks
- Tasks show title, description, and due date
- Full CRUD operations with backend persistence
- User-specific tasks (each user sees only their own)

**Kanban Board:**
- Three columns: **Pending**, **In Progress**, **Completed**
- Drag-and-drop tasks between columns
- Status updates persist instantly to backend
- Mobile responsive design

**Persistent Data:**
- Local state with localStorage (client-side)
- Backend sync when authenticated (server-side database)
- Task filtering by status

**Code Quality:**
- TypeScript for type safety
- ESLint + Prettier for code consistency
- Integration tests covering auth, CRUD, and drag-drop workflows
- Clean folder structure and reusable components

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (fast build tool)
- Tailwind CSS (styling)
- Zustand (state management)
- dnd-kit (drag-and-drop)
- React Icons

**Backend:**
- Node.js + Express
- Prisma ORM
- SQLite (default; easily swappable to PostgreSQL)
- JWT authentication
- bcrypt (password hashing)

---

## 📁 Folder Structure

```
kanban-board/
├── src/                      # Frontend source
│   ├── components/           # React components (Board, Column, TaskCard, AuthBar, etc.)
│   ├── store/                # Zustand stores (kanbanStore, authStore)
│   ├── hooks/                # Custom hooks (useLocalStorage)
│   ├── types/                # TypeScript interfaces
│   ├── api.ts                # API client (fetch wrapper)
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── server/                   # Backend source
│   ├── src/
│   │   ├── controllers/      # Business logic (auth, users, tasks)
│   │   ├── routes/           # API endpoints (auth, users, tasks)
│   │   ├── middleware/       # JWT authentication middleware
│   │   ├── utils/            # Utilities (hashing, etc.)
│   │   ├── app.ts            # Express app setup
│   │   ├── index.ts          # Server entry point
│   │   └── tests/            # Integration tests
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   ├── .env.example          # Environment variables template
│   ├── package.json          # Backend dependencies
│   └── tsconfig.json         # TypeScript config
├── .eslintrc.json            # ESLint config (frontend)
├── .prettierrc.json          # Prettier config (frontend)
├── package.json              # Frontend dependencies
├── tsconfig.json             # TypeScript config
├── vite.config.ts            # Vite config
└── README.md                 # This file
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm

### Frontend Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   ```
   http://localhost:5173
   ```

   **Optional:** Set a custom API URL in a `.env` file:
   ```
   VITE_API_URL=http://localhost:4000/api
   ```

### Backend Setup

1. **Navigate to server:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env`:
   ```
   DATABASE_URL="file:./dev.db"
   PORT=4000
   JWT_SECRET=your-super-secret-key
   ```

4. **Run Prisma migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start the server:**
   ```bash
   npm run dev
   ```

   Server will be available at `http://localhost:4000`

---

## 📡 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Auth Endpoints

**POST /auth/signup**
- **Request:** `{ email: string, password: string, name?: string }`
- **Response:** `{ token: string, user: { id, email, name } }`

**POST /auth/login**
- **Request:** `{ email: string, password: string }`
- **Response:** `{ token: string, user: { id, email, name } }`

### User Endpoints (Auth Required)

**GET /users/me**
- **Response:** `{ id, email, name, createdAt }`

**PUT /users/me**
- **Request:** `{ name?: string, email?: string, password?: string }`
- **Response:** `{ id, email, name }`

**DELETE /users/me**
- **Response:** `{ ok: true }`

### Task Endpoints (Auth Required)

**POST /tasks**
- **Request:** `{ title: string, description?: string, status?: "PENDING" | "IN_PROGRESS" | "COMPLETED", dueDate?: ISO-8601 }`
- **Response:** Task object with id, createdAt

**GET /tasks**
- **Query:** `?status=PENDING` (optional filter)
- **Response:** Array of task objects

**GET /tasks/:id**
- **Response:** Single task object

**PUT /tasks/:id**
- **Request:** `{ title?: string, description?: string, status?: string, dueDate?: ISO-8601 }`
- **Response:** Updated task object

**DELETE /tasks/:id**
- **Response:** `{ ok: true }`

### Headers

All endpoints except `/auth/signup` and `/auth/login` require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 🧪 Testing

### Run Tests

**Frontend:** (smoke test)
```bash
npm run lint
```

**Backend:** (all integration tests)
```bash
cd server
npm run test
```

Tests include:
- User authentication (signup, login)
- Task CRUD operations
- Status filtering
- Profile management
- Full integration workflow

---

## 🎨 Development

### Code Quality

**Format code:**
```bash
npm run format
```

**Check for linting errors:**
```bash
npm run lint
```

**Type checking:**
```bash
npm run type-check
```

---

## 📦 Production Build

### Frontend

```bash
npm run build
npm run preview
```

Builds optimized static files in `dist/`.

### Backend

```bash
cd server
npm run build
npm start
```

Starts the server with compiled JavaScript.

---

## 🔐 Security Notes

- **Passwords:** Hashed using bcrypt (10 salt rounds)
- **Tokens:** JWT with 7-day expiration
- **CORS:** Enabled on server (configure as needed)
- **Input Validation:** All endpoints validate required fields
- **User Isolation:** Tasks are user-specific; users can only access their own tasks

---

## 🌐 Environment Variables

**Frontend** (optional `.env`):
```
VITE_API_URL=http://localhost:4000/api
```

**Backend** (required `.env` in `server/`):
```
DATABASE_URL=file:./dev.db              # SQLite (local) or PostgreSQL connection string
PORT=4000                               # Server port
JWT_SECRET=replace_with_strong_secret   # Secret for signing tokens
```

---

## 🚀 Deployment

### Frontend Deployment (Vercel / Netlify)
1. Build: `npm run build`
2. Deploy `dist/` folder
3. Set environment variable: `VITE_API_URL=<your-backend-url>`

### Backend Deployment (Heroku / Railway / AWS)
1. Build: `npm run build` (in `server/`)
2. Set environment variables on platform
3. Run migrations: `npx prisma migrate deploy`
4. Start: `npm start`

---

## 📝 Plagiarism Statement

This project is **100% original work** written for the SDE assignment. All code follows best practices for clean architecture, state management, and API design. No external templates or boilerplate code was used beyond the standard React + TypeScript setup.

---

## 👤 Author

**Amir Hussain**
- [LinkedIn](https://www.linkedin.com/in/amir-hussain-49383b259/)
- [GitHub](https://github.com/123-Amir)

---

## 📄 License

This project is provided as-is for educational purposes.
