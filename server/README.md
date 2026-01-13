# 📋 Kanban Board - Backend API Server

A RESTful API backend for the Kanban board task management system built with **Node.js**, **Express**, **TypeScript**, and **Prisma ORM**. Provides complete authentication, user management, and task CRUD operations with JWT-based security.

## 🎯 Project Overview

**Kanban Board** is a full-stack task management application featuring:
- User authentication (signup, login, logout)
- Profile management (edit name/email, delete account)
- Task management with full CRUD operations
- Task filtering by status (Pending, In Progress, Completed)
- Drag-and-drop task board interface
- Persistent data storage with SQLite (development) or PostgreSQL (production)
- Mobile-responsive design

This is the **backend API server** component. The frontend is a React + TypeScript application.

---

## ⚙️ Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** Prisma ORM + SQLite (dev) / PostgreSQL (prod)
- **Authentication:** JWT (JSON Web Tokens)
- **Password:** bcrypt (10 salt rounds)
- **Testing:** Supertest + custom integration tests
- **Code Quality:** ESLint + Prettier

---

## 📁 Project Structure

```
server/
├── src/
│   ├── controllers/        # Business logic for auth, users, tasks
│   ├── routes/             # API endpoint definitions
│   ├── middleware/         # JWT authentication middleware
│   ├── utils/              # Helper functions (password hashing)
│   ├── tests/              # Integration test scripts
│   ├── app.ts              # Express app configuration
│   └── index.ts            # Server entry point
├── prisma/
│   ├── schema.prisma       # Database schema (User, Task models)
│   └── migrations/         # Database migration files
├── .env.example            # Environment variables template
├── .eslintrc.json          # ESLint configuration
├── .prettierrc.json        # Prettier configuration
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Step 1: Install Dependencies

cd server
npm install
```

### Step 2: Set Up Environment Variables

Copy the example environment file and edit with your values:

cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="file:./dev.db"
PORT=4000
JWT_SECRET=your-super-secret-key-change-me
```

### Step 3: Initialize Database

Run Prisma migrations to create tables:


npx prisma migrate dev --name init


This will:
- Create SQLite database (`dev.db`)
- Create `User` and `Task` tables
- Generate Prisma Client

### Step 4: Start the Server

**Development mode** (with hot reload):

npm run dev
```

**Production mode** (after building):

npm run build
npm start
```

Server will be available at:
```
http://localhost:4000
```

---

## 📡 API Documentation

### Base URL
```
http://localhost:4000/api
```

### Authentication Endpoints

#### POST `/auth/signup`
Create a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### POST `/auth/login`
Authenticate existing user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### User Endpoints (Auth Required)

#### GET `/users/me`
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2026-01-13T16:00:00.000Z"
}
```

#### PUT `/users/me`
Update user profile.

**Request:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "newpassword123"
}
```

#### DELETE `/users/me`
Delete user account and all associated tasks.

**Response:**
```json
{ "ok": true }
```

### Task Endpoints (Auth Required)

#### POST `/tasks`
Create a new task.

**Request:**
```json
{
  "title": "Build feature X",
  "description": "Implement user dashboard",
  "status": "PENDING",
  "dueDate": "2026-01-20T00:00:00.000Z"
}
```

**Response:**
```json
{
  "id": 1,
  "title": "Build feature X",
  "description": "Implement user dashboard",
  "status": "PENDING",
  "dueDate": "2026-01-20T00:00:00.000Z",
  "userId": 1,
  "createdAt": "2026-01-13T16:00:00.000Z"
}
```

#### GET `/tasks`
Retrieve all tasks for the user.

**Query Parameters:**
- `status` (optional): Filter by status (`PENDING`, `IN_PROGRESS`, `COMPLETED`)

**Example:** `GET /tasks?status=IN_PROGRESS`

**Response:**
```json
[
  {
    "id": 1,
    "title": "Build feature X",
    "status": "IN_PROGRESS",
    ...
  }
]
```

#### GET `/tasks/:id`
Get a single task.

**Response:** Single task object

#### PUT `/tasks/:id`
Update task details.

**Request:**
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "COMPLETED",
  "dueDate": "2026-01-25T00:00:00.000Z"
}
```

#### DELETE `/tasks/:id`
Delete a task.

**Response:**
```json
{ "ok": true }
```

---

## 🧪 Testing

Run all integration tests:

```bash
npm run test
```

Individual tests:

```bash
# Test authentication (signup, login)
npx ts-node src/tests/auth_script.js

# Test task CRUD operations
npx ts-node src/tests/tasks_script.js

# Run full integration workflow
npx ts-node src/tests/smoke_test.js
```

**Test Coverage:**
- ✅ User signup and login
- ✅ Task creation, retrieval, update, deletion
- ✅ Status filtering
- ✅ Profile management
- ✅ Full end-to-end workflow

All tests pass successfully ✓

---

## 🎨 Code Quality

### Linting

Check for code issues:
```bash
npm run lint
```

### Formatting

Auto-format code:
```bash
npm run format
```

### Type Checking

Verify TypeScript types:
```bash
npm run type-check
```

---

## 🗄️ Database

### Development (SQLite)

Default setup uses SQLite for easy local development:
```
DATABASE_URL="file:./dev.db"
```

Database file: `server/dev.db`

### Production (PostgreSQL)

Update `.env` for PostgreSQL:
```
DATABASE_URL="postgresql://user:password@localhost:5432/kanban"
```

Then run migrations:
```bash
npx prisma migrate deploy
```

### Schema

**User Table:**
- `id` (Int, Primary Key)
- `email` (String, Unique)
- `password` (String, hashed)
- `name` (String, optional)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)
- `tasks` (Relation to Task)

**Task Table:**
- `id` (Int, Primary Key)
- `title` (String)
- `description` (String, optional)
- `status` (String: PENDING, IN_PROGRESS, COMPLETED)
- `dueDate` (DateTime, optional)
- `userId` (Int, Foreign Key)
- `createdAt` (DateTime)
- `user` (Relation to User)

---

## 🔐 Security Features

- **Password Hashing:** bcrypt with 10 salt rounds
- **JWT Auth:** Tokens expire after 7 days
- **CORS:** Enabled for frontend communication
- **Input Validation:** All endpoints validate required fields
- **User Isolation:** Users can only access their own data
- **Error Handling:** Consistent error responses with appropriate HTTP codes

---

## 🚀 Running Frontend + Backend Together

### Terminal 1: Backend
```bash
cd server
npm run dev
```

### Terminal 2: Frontend
```bash
npm run dev
```

Then open: `http://localhost:5173`

The frontend automatically connects to `http://localhost:4000/api`

---

## 📚 Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | - | Database connection string |
| `PORT` | No | 4000 | Server port |
| `JWT_SECRET` | Yes | - | Secret key for signing JWT tokens |

---

## 🛠️ Build & Deploy

### Build for Production

```bash
npm run build
```

Creates `dist/` folder with compiled JavaScript.

### Run Production Build

```bash
npm start
```

---

## 📖 Documentation

- **Main README:** [../README.md](../README.md) — Full project overview, tech stack, setup
- **Frontend Code:** [../src](../src) — React + TypeScript frontend
- **API Tests:** [src/tests](src/tests) — Integration test examples

---

## 👨‍💻 Author

**Amir Hussain**
- GitHub: [github.com/123-Amir](https://github.com/123-Amir)
- LinkedIn: [linkedin.com/in/amir-hussain-49383b259](https://www.linkedin.com/in/amir-hussain-49383b259/)

---

## 📄 License

Educational project - All rights reserved.
