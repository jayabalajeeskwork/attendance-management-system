# Attendance Management System

A separate MERN attendance application with Admin and Employee portals.

## Stack
- React + Vite + React Router
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication + bcrypt
- IP allow-list, attendance password, browser GPS geofence
- Server-generated timestamps in Asia/Kolkata

## Requirements
Node.js 20+, MongoDB 6+.

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
Edit `.env` before seeding. The seed command creates the first admin using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

### 2. Frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open http://localhost:5173

## Initial admin
Credentials are taken from backend `.env`. Defaults in `.env.example` are development-only; change them before use.

## Attendance rules
1. Employee logs in.
2. Employee enters the attendance password configured by admin.
3. Browser requests GPS permission.
4. Backend checks the request's public IP against the admin-configured allow-list and checks GPS distance.
5. Backend records check-in/check-out time. Client time is not trusted.

For local testing, set `ALLOW_ANY_IP=true` and `REQUIRE_GPS=false` in backend `.env`. These are development-only settings. For production, use HTTPS and set them back to false/true respectively.

## Important IP deployment note
The backend must see the real client IP. If deployed behind a reverse proxy, configure `TRUST_PROXY` to the exact trusted proxy hop count or trusted proxy addresses. Do not blindly trust arbitrary `X-Forwarded-For` headers. Office public IPs can be added/removed in Admin > Settings.

## Roles and data visibility
- Admin: employee management, all attendance records, settings, reports and corrections.
- Employee: own dashboard, today's attendance and own attendance history only.
- Every attendance record is tied to the authenticated user on the server.

## API overview
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/attendance/verification`
- `POST /api/attendance/check-in`
- `POST /api/attendance/check-out`
- `GET /api/attendance/today`
- `GET /api/attendance/my`
- `GET /api/admin/dashboard`
- `GET|POST /api/admin/employees`
- `PATCH /api/admin/employees/:id`
- `GET /api/admin/attendance`
- `GET|GET /api/admin/settings`
- `PUT /api/admin/settings`
- `PATCH /api/admin/attendance/:id/correction`

## Current scope and extensions\nThe starter includes employee creation, role-based dashboards, attendance history, IP/GPS/password checks, settings, filters and admin corrections. Excel/CSV export, leave management, notifications and automatic shift-window enforcement are not included yet and can be added as the next development phase.\n\n## Production checklist
- Use HTTPS.
- Set a strong JWT_SECRET and admin password.
- Set `ALLOW_ANY_IP=false`, `REQUIRE_GPS=true`.
- Configure trusted proxy settings correctly.
- Restrict CORS to the deployed frontend URL.
- Use a managed MongoDB instance with backups.
- Consider device management / managed Wi-Fi for stronger physical-presence assurance. IP and GPS checks can be spoofed and are not absolute proof.
