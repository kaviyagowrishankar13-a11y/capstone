# Smart Waste Management System

Full-stack starter project matching the supplied requirements.

## Stack
- Client: React + Vite + React Router
- Server: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: bcryptjs + JWT
- API testing: Postman

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Git

## 1. Configure the backend

Open a terminal in `server`:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in:
- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `PORT`: 5000

Create the first admin account using the register endpoint, then promote its role to `admin` in MongoDB Atlas (Users collection). Public registration always creates normal users.

Start backend:

```bash
npm run dev
```

Backend runs at http://localhost:5000

## 2. Configure the frontend

Open another terminal in `client`:

```bash
npm install
```

Copy `.env.example` to `.env` (default API URL is http://localhost:5000/api).

Start frontend:

```bash
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## 3. Main API endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| POST | `/api/reports` | User |
| GET | `/api/reports/my` | User |
| PUT | `/api/reports/:id` | Owner, only while Reported |
| DELETE | `/api/reports/:id` | Owner while Reported, or Admin |
| GET | `/api/reports` | Admin |
| PATCH | `/api/reports/:id/status` | Admin |
| GET | `/api/reports/stats` | Admin |

## 4. Notes
- Reports default to `Reported`; report date and reporter are assigned by the server.
- Users can see only their own reports.
- Admins can see all reports, filter by status, update status and delete reports.
- Passwords are hashed with bcryptjs; login returns a JWT.
- This is a learning/college project starter. Add production-grade rate limiting, email verification, HTTPS, secure deployment secrets and stronger operational logging before public deployment.
