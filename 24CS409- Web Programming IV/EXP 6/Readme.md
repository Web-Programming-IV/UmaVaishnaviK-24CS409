# Experiment 6: Connecting Frontend with Backend (Full-Stack Application)

## 1. Experiment Title
Connecting React Frontend with Express.js Backend and MongoDB Database in the complete **SEWORA – Smart Tailor Booking & Workload Management System** (continued from EXP 5).

## 2. Aim
To connect the complete SEWORA React frontend with the Node.js/Express.js REST API backend and MongoDB database so that customer registration, login, tailor discovery, stitching bookings, measurement passport, and tailor workload/order management work end-to-end.

## 3. Software Requirements
- **Frontend:** React 18, Vite 6, React Router 7, Axios, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8, JWT, bcryptjs, CORS, dotenv
- **Database:** MongoDB
- **Tools:** VS Code, Browser / Postman

## 4. Algorithm
1. Start the Express.js backend and connect to MongoDB using Mongoose (`MONGO_URI`).
2. Expose REST APIs for `/api/auth`, `/api/tailors`, `/api/services`, `/api/bookings`, and `/api/measurements`.
3. Configure the React client (`src/services/seworaApi.js` and `src/services/authService.js`) to communicate with the Express API.
4. Maintain all SEWORA pages from EXP 5: `Home`, `Login`, `Register`, `ExploreTailors`, `TailorDetails`, `BookService`, `CustomerDashboard`, `TailorDashboard`, `OrderTracking`, and `MeasurementPassport`.
5. Allow customers to submit stitching bookings via `BookService`, store them in MongoDB, and view them in `CustomerDashboard`.
6. Allow tailors to view bookings, manage services, and update order status and delivery details from `TailorDashboard`.

## 5. Program / Implementation Details
- `client/`: Complete React + Vite frontend continued from EXP 5 with full SEWORA UI styling (`global.css`, `Home.css`, `Login.css`, `Register.css`, `Dashboard.css`).
- `server/`: Complete Express + Mongoose backend with JWT authentication, models (`User`, `TailorProfile`, `Service`, `Booking`, `Measurement`), controllers, and routes.
- `Output Screenshots/`: Folder reserved for actual runtime screenshots.

## 6. Output
- **Express + MongoDB Backend (`http://localhost:5000/api/tailors`):** Returned HTTP `200 OK` with `success: true` and `count: 4` tailor records from MongoDB (`exp6_api_response.png`).
- **React Frontend Connected to Backend (`http://localhost:5173/tailors`):** Fetched `/api/tailors` via Axios and rendered all 4 tailor cards dynamically with live capacity and delivery estimates (`exp6_frontend_backend.png`).
- **End-to-End Booking Persistence (`POST /api/bookings` -> MongoDB -> Customer Dashboard):** Registered customer `Kavya Ramesh` (`kavya.exp6@sewora.in`), submitted a `Blouse` booking for `Kalaignar Bridal Atelier` (`POST /api/bookings` returned `201 Created`, Booking ID `SEW-953426`), and verified it appears in `http://localhost:5173/customer/dashboard` (`exp6_booking_created.png`).

## 7. Result
The complete SEWORA application from EXP 5 was successfully continued into EXP 6 as a full-stack MERN application with working REST API integration between React, Express.js, and MongoDB.
