# SSN Server (Express + TypeScript + MongoDB)

## Quick Start

1. Copy env file
```
cp .env.example .env
```
2. Ensure MongoDB is running locally at `mongodb://localhost:27017/ssn`.
3. Install dependencies
```
pnpm install
```
4. Run dev
```
pnpm run dev
```

Server runs on http://localhost:4000

## API Overview
- POST /api/auth/signup
- POST /api/auth/login
- GET  /api/users/me
- POST /api/teams
- GET  /api/teams/mine
- POST /api/tasks
- GET  /api/tasks/mine
- GET  /api/tasks/:id
- PATCH /api/tasks/:id/status
- POST /api/attendance
- GET  /api/attendance/mine
- POST /api/notifications
- GET  /api/notifications/mine
- PATCH /api/notifications/:id/read
- GET  /api/portfolio/mine
- POST /api/portfolio/mine
- GET  /api/portfolio/:studentId
- GET  /api/mentors/best
- GET  /api/mentors/dashboard (mentor only)
- GET  /api/hod/mentors (hod only)
- GET  /api/hod/students (hod only)
- POST /api/hod/documents (hod only)
- GET  /api/hod/documents (hod only)
- GET  /api/hod/escalations (hod only)
- PATCH /api/hod/escalations/:id (hod only)
- POST /api/gpa
- GET  /api/gpa/mine
- POST /api/escalations (student/mentor)
- GET  /api/escalations/mine (student/mentor)
- POST /api/links/student-to-mentor (student/mentee)

Use Bearer token from login response for auth-required endpoints.