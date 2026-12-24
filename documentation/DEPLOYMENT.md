# MahaLaxmi Cycles — Stage 2 Deployment & Setup Guide

## Architecture Overview
- **Frontend (`frontend/`)**: React 18 + React Router v6 + Vite + PWA (`vercel.json` SPA rewrites) -> deploy on **Vercel**.
- **Backend (`backend/`)**: Java 17 + Spring Boot 3.3.5 + Spring Security (JWT + BCrypt) + Spring Data MongoDB + Brevo Transactional Email API (`Dockerfile`) -> deploy on **Render**.
- **Database**: **MongoDB Atlas** Cloud.
- **Email Service**: **Brevo API v3** (`https://api.brevo.com/v3/smtp/email`).

---

## 1. Local Development

### Backend
```bash
cd backend
cp .env.example .env
# Set MONGODB_URI, JWT_SECRET, BREVO_API_KEY
mvn spring-boot:run
```
Runs at `http://localhost:8080`. Initial seed creates the 2 Admin accounts (`ADM-1`, `ADM-2`), business settings, categories, and sample products using `ADMIN1_INITIAL_PASSWORD` / `ADMIN2_INITIAL_PASSWORD` (BCrypt hashed).

### Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Runs at `http://localhost:5173` (Vite proxies `/api` and `/uploads` to `http://localhost:8080`).

---

## 2. Production Deployment

### A. MongoDB Atlas
1. Create a free M0 cluster in MongoDB Atlas.
2. Add a database user (`readWriteAnyDatabase` or DB-specific `readWrite` on `mahalaxmi_cycles`) and whitelist Render IPs (`0.0.0.0/0` or Render outbound IPs).
3. Copy the SRV connection string into `MONGODB_URI`.

### B. Render (Spring Boot Backend)
1. Create a new **Web Service** on Render pointing to this repository with **Root Directory** = `backend` and **Runtime** = `Docker`.
2. Add Environment Variables:
   - `MONGODB_URI`
   - `JWT_SECRET` (64+ char random secret)
   - `ALLOWED_ORIGINS` = `https://your-frontend.vercel.app`
   - `BREVO_API_KEY`
   - `BREVO_SENDER_EMAIL` = `tusharparekh222@gmail.com` (verified sender in Brevo)
   - `OWNER_NOTIFICATION_EMAIL` = `tusharparekh222@gmail.com`
   - `PUBLIC_BASE_URL` = `https://your-backend.onrender.com`
   - `ADMIN1_INITIAL_PASSWORD` & `ADMIN2_INITIAL_PASSWORD`
3. Health check path: `/api/health`.

### C. Vercel (ReactJS Frontend)
1. Import repository on Vercel with **Root Directory** = `frontend` and **Framework Preset** = `Vite`.
2. Set Environment Variable:
   - `VITE_API_BASE_URL` = `https://your-backend.onrender.com/api`
3. Deploy. `frontend/vercel.json` handles client-side React Router routes.
