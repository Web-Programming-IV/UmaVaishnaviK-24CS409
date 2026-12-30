# Experiment 10: Deployment of MERN Application on Cloud

## 1. Experiment Title
Cloud Deployment Preparation of **SEWORA – Smart Tailor Booking & Workload Management System** (continued from EXP 9).

## 2. Aim
To prepare and configure the complete SEWORA MERN application for cloud deployment using **Vercel** (React frontend), **Render** (Node.js/Express + Socket.IO backend), and **MongoDB Atlas** (cloud database).

## 3. Software Requirements
- **Frontend Hosting:** Vercel (`client/vercel.json`, `vite build`)
- **Backend Hosting:** Render (`server/render.yaml`, `npm start`)
- **Cloud Database:** MongoDB Atlas
- **Environment Config:** `client/.env.example`, `server/.env.example`

## 4. Algorithm
1. Configure `client/vercel.json` with SPA rewrite rules so React Router routes resolve correctly on Vercel.
2. Create `client/.env.example` specifying `VITE_API_URL` and `VITE_SOCKET_URL` pointing to the deployed backend URL.
3. Create `server/render.yaml` defining the Render Web Service build (`npm install`) and start (`npm start`) commands with production environment variable keys (`NODE_ENV`, `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`).
4. Create `server/.env.example` with a MongoDB Atlas SRV connection string placeholder (no real credentials committed).
5. Verify the production build locally using `npm run build`.

## 5. Cloud Deployment Steps (Manual Account Setup)
1. **MongoDB Atlas:** Create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0` for Render), and copy the connection string into `MONGO_URI`.
2. **Render (Backend):** Connect your GitHub repo, set Root Directory to `24CS409- Web Programming IV/EXP 10/server`, set `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` in Render Environment Variables, and deploy.
3. **Vercel (Frontend):** Import your GitHub repo, set Root Directory to `24CS409- Web Programming IV/EXP 10/client`, set `VITE_API_URL` and `VITE_SOCKET_URL` to your Render URL, and deploy.

## 6. Output
- **Cloud Deployment Configuration:** Configured `EXP 10/client/vercel.json` (SPA rewrites), `EXP 10/client/.env.example` (`VITE_API_URL`, `VITE_SOCKET_URL`), `EXP 10/server/render.yaml` (Render Web Service), and `EXP 10/server/.env.example` (MongoDB Atlas SRV placeholder).
- **Production Build Execution (`npm run build` in `EXP 10/client`):** Vite built 1,698 modules cleanly into `dist/` (`dist/index.html` 0.80 kB, `dist/assets/index-Dgd-t8z0.css` 26.24 kB, `dist/assets/index-DR5bwzln.js` 375.71 kB) in 11.11s, verified via `vite preview` at `http://localhost:4173/` (`exp10_production_build.png`).
- *Note: Live cloud deployment on Vercel, Render, and MongoDB Atlas has not been executed yet because it requires personal cloud account credentials.*

## 7. Result
The complete SEWORA MERN application (including all features from EXP 1–9) has been successfully configured and prepared for cloud deployment on Vercel, Render, and MongoDB Atlas. *(Actual live cloud deployment requires personal MongoDB Atlas, Render, and Vercel account credentials.)*
