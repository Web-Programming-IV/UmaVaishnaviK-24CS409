# Experiment 8: Integrating MongoDB with React for Data Display

## 1. Experiment Title
Integrating MongoDB with React for Dynamic Data Display in **SEWORA – Smart Tailor Booking & Workload Management System** (continued from EXP 7).

## 2. Aim
To connect the complete SEWORA React frontend with MongoDB through Express.js REST APIs and dynamically display live database records—such as tailor profiles, services, and customer bookings—with proper loading states and error handling.

## 3. Software Requirements
- **Frontend:** React 18, Vite 6, React Router 7, Axios, Socket.IO Client, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8, Socket.IO, JWT, bcryptjs, CORS, dotenv
- **Database:** MongoDB
- **Tools:** VS Code, Browser

## 4. Algorithm
1. Start the Express.js backend and connect to MongoDB using Mongoose (`MONGO_URI`).
2. Expose REST API endpoints (`/api/tailors`, `/api/services`, `/api/bookings`, `/api/measurements`) that query MongoDB documents and populate related references.
3. In React (`ExploreTailors`, `CustomerDashboard`, `TailorDashboard`, `OrderTracking`), call the Axios service helpers inside `useEffect`.
4. Track `loading` and `error` states so users see clear loading indicators while fetching and helpful messages if a request fails.
5. Render the retrieved MongoDB records dynamically using `.map()` and keep the UI synchronized when records change via API responses or Socket.IO events.

## 5. Program / Implementation Details
- `client/`: Complete SEWORA React application continued from EXP 7 with dynamic data display in `ExploreTailors.jsx`, `CustomerDashboard.jsx`, `TailorDashboard.jsx`, and `OrderTracking.jsx`.
- `server/`: Complete Express + Mongoose + Socket.IO backend serving live MongoDB data.
- `Output Screenshots/`: Contains actual screenshots captured from the running application.

## 6. Output
- **MongoDB Connection:** Express backend connected to MongoDB (`127.0.0.1:27017/sewora`) and served live tailor, service, and booking documents.
- **Dynamic Data Display in React (`http://localhost:5173/tailors`):** `ExploreTailors.jsx` fetched `/api/tailors` inside `useEffect` with loading/error handling and rendered all 5 live MongoDB tailor records dynamically (`exp8_mongodb_data_display.png`).

## 7. Result
MongoDB was successfully integrated with the SEWORA React frontend via Express REST APIs for dynamic, database-driven data display while preserving all authentication, booking, and real-time features from EXP 1–7.
