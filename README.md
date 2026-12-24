# MahaLaxmi Cycles — Complete Retail Shop & Repair Management System

**Business Name:** MahaLaxmi Cycles (Adalaj, Gandhinagar, Gujarat)  
**Products & Services:** Bicycles, Tricycles, Gas Stoves, Genuine Accessories, Spare Parts & Repair Workshop

---

## Project Structure

- **`frontend/`**: Production **ReactJS 18 + React Router + Vite + PWA** application (Vercel-ready).
- **`backend/`**: Production **Java 17 + Spring Boot 3 + Spring Security (JWT) + MongoDB Atlas + Brevo Email API** REST backend (Render/Docker-ready).
- **`documentation/`**: [DEPLOYMENT.md](documentation/DEPLOYMENT.md) and [API_REFERENCE.md](documentation/API_REFERENCE.md).
- **Root (`index.html`, `assets/`, `sw.js`)**: Approved **Stage 1** HTML5/CSS3/Vanilla JS interactive prototype (live on GitHub Pages).

---

## Quick Start (Stage 2 Production Stack)

1. Configure `backend/.env` from `backend/.env.example` (`MONGODB_URI`, `JWT_SECRET`, `BREVO_API_KEY`).
2. Start backend:
   ```bash
   cd backend && mvn spring-boot:run
   ```
3. Start frontend:
   ```bash
   cd frontend && npm install && npm run dev
   ```

See [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for MongoDB Atlas, Render, Vercel, and Brevo setup.
