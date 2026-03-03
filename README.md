# CampusConnect (MERN mini project)

CampusConnect is a web-based platform designed to streamline student-faculty collaboration in academic institutions. It enables faculty to post tasks and students to apply based on skills and availability, promoting structured communication, upskilling, and recognition through a centralized, gamified system.

A centralized skill development & contribution tracking platform for campuses. Features: user management with roles (student/faculty/admin), task management, notifications, skill-based matchmaking, contributions/rewards, portfolios, feedback, and admin approvals.

## Stack
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth, Helmet, CORS, Morgan
- Frontend: React (Vite), React Router, Framer Motion, Axios

## Setup
1) Backend
```
cd backend
npm install
cp env.example .env   # then edit
# set MONGO_URI to your cluster, e.g.
# MONGO_URI=mongodb+srv://jemimaasok:<db_password>@cluster0.jwsiwug.mongodb.net/campusconnect
npm run dev
```

2) Frontend
```
cd frontend
npm install
npm run dev
```

3) Default API base: `http://localhost:5000/api` (configure `VITE_API_BASE` in a `.env` file inside `frontend/` if needed).

## Key API routes (prefix `/api`)
- `POST /auth/register` (student/faculty), `POST /auth/login`
- `GET /users/me`, `PUT /users/me`
- `GET /tasks` (match=true for student skill match), `POST /tasks` (faculty/admin), `PUT /tasks/:id`, `PUT /tasks/:id/status`, `DELETE /tasks/:id`
- `POST /applications/:taskId/apply` (student), `GET /applications/me` (student), `GET /applications/task/:taskId` (faculty/admin), `PUT /applications/:id/status`
- `GET /notifications`, `POST /notifications/:id/read`
- `GET /contributions/me` (student), `POST /contributions/award` (faculty/admin)
- `GET /feedback/student/:id`, `POST /feedback` (faculty/admin)
- `GET /admin/stats`, `GET /admin/faculty/pending`, `POST /admin/faculty/:id/approve`

## Notes
- Faculty accounts require admin approval (via `/admin/faculty/pending` then approve).
- Badges can be created via `POST /contributions/badges` (admin) and fetched via `GET /contributions/badges`.
- Add your own certificate URL generation later if desired.
