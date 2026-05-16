# TaskFlow – Team Task Manager

A full-stack collaborative task management web application built with the **MERN Stack** (MongoDB, Express.js, React, Node.js).

## 🚀 Live Demo

> **Deployed URL:** *(Add your Railway URL here after deployment)*

## ✨ Features

- **User Authentication** – JWT-based signup/login
- **Project Management** – Create projects, add/remove members
- **Role-Based Access** – Admin (full control) vs Member (view & update assigned tasks)
- **Kanban Board** – Visual To Do / In Progress / Done columns
- **Task Management** – Title, description, priority, due date, assignee
- **Analytics Dashboard** – Charts for task status, tasks per user, overdue tracking

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18 + Vite, Chart.js, Lucide   |
| Backend    | Node.js, Express.js 4               |
| Database   | MongoDB Atlas + Mongoose 8          |
| Auth       | JWT (jsonwebtoken) + bcryptjs       |
| Styling    | Vanilla CSS (dark glassmorphism)    |
| Deployment | Railway                             |

## 📁 Project Structure

```
team-task-manager/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # JWT auth, role check
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/        # Axios service layer
    │   ├── components/ # Reusable components
    │   ├── context/    # Auth context
    │   └── pages/      # Route-level pages
    └── index.html
```

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)

### 1. Clone & Install

```bash
# Clone the repository
git clone <your-repo-url>
cd team-task-manager

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# In /backend, create .env from example
cd backend
cp .env.example .env
```

Edit `.env`:
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/teamtaskmanager
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### 3. Run Locally

```bash
# Terminal 1 – Backend
cd backend
npm run dev

# Terminal 2 – Frontend
cd frontend
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:5173

## 🌐 Deployment on Railway

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

### Step 2: Deploy Backend
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select the **backend** folder (or use root with `rootDirectory = backend`)
3. Add environment variables:
   - `MONGO_URI` – MongoDB Atlas connection string
   - `JWT_SECRET` – Secret key
   - `PORT` – 5000
   - `CORS_ORIGIN` – Your frontend Railway URL
   - `NODE_ENV` – production

### Step 3: Deploy Frontend
1. New Service → GitHub → frontend folder
2. Build command: `npm run build`
3. Start command: `npx serve dist`
4. Add environment variable:
   - `VITE_API_URL` – Your backend Railway URL + `/api`

### Step 4: Connect Frontend ↔ Backend
- Set `CORS_ORIGIN` in backend to your frontend Railway URL
- Set `VITE_API_URL` in frontend to your backend Railway URL + `/api`

## 📡 API Reference

| Method | Endpoint                        | Description          | Access   |
|--------|---------------------------------|----------------------|----------|
| POST   | /api/auth/register              | Register user        | Public   |
| POST   | /api/auth/login                 | Login + get JWT      | Public   |
| GET    | /api/auth/me                    | Get current user     | Auth     |
| GET    | /api/projects                   | List my projects     | Auth     |
| POST   | /api/projects                   | Create project       | Auth     |
| GET    | /api/projects/:id               | Get project          | Member+  |
| PUT    | /api/projects/:id               | Update project       | Admin    |
| DELETE | /api/projects/:id               | Delete project       | Owner    |
| POST   | /api/projects/:id/members       | Add member           | Admin    |
| DELETE | /api/projects/:id/members/:uid  | Remove member        | Admin    |
| GET    | /api/tasks/project/:projectId   | List tasks           | Member+  |
| POST   | /api/tasks/project/:projectId   | Create task          | Admin    |
| PUT    | /api/tasks/:id                  | Update task          | Admin/Assignee |
| DELETE | /api/tasks/:id                  | Delete task          | Admin    |
| GET    | /api/dashboard/stats            | Dashboard stats      | Auth     |

## 🔐 Role Permissions

| Action                | Admin | Member |
|-----------------------|-------|--------|
| Create tasks          | ✅    | ❌     |
| Edit all task fields  | ✅    | ❌     |
| Update task status    | ✅    | ✅ (own) |
| Delete tasks          | ✅    | ❌     |
| Add/Remove members    | ✅    | ❌     |
| View project          | ✅    | ✅     |

## 👨‍💻 Author

Built for the Full-Stack Coding Assignment using the MERN stack.
