# Experiment 7: Real-Time Web Application Using WebSockets

## 1. Experiment Title
Real-Time Booking Notifications and Live Order Status Updates using Socket.IO in the complete **SEWORA – Smart Tailor Booking & Workload Management System** (continued from EXP 6).

## 2. Aim
To integrate Socket.IO into the full SEWORA application from EXP 6 so that new customer bookings instantly notify the tailor dashboard and tailor status updates instantly reflect on the customer dashboard without refreshing the page.

## 3. Software Requirements
- **Frontend:** React 18, Vite 6, React Router 7, Axios, Socket.IO Client, Lucide React
- **Backend:** Node.js, Express 4, Socket.IO, Mongoose 8, JWT, bcryptjs, CORS, dotenv
- **Database:** MongoDB
- **Tools:** VS Code, Browser

## 4. Algorithm
1. Wrap the Express app in Node's `http.createServer(app)` inside `server/server.js`.
2. Attach a `Socket.IO` `Server` instance with CORS enabled and store it via `app.set('io', io)`.
3. Log `connection` and `disconnect` socket lifecycle events.
4. In `server/controllers/bookingController.js`:
   - On `POST /api/bookings` (`createBooking`), emit `booking:new` with the populated booking and notification text.
   - On `PUT /api/bookings/:id` (`updateBooking`), emit `booking:statusUpdated` with the updated booking and notification text.
5. In `client/src/services/socket.js`, export a singleton Socket.IO client helper `getSocket()`.
6. In `TailorDashboard.jsx`, subscribe to `booking:new` and `booking:statusUpdated` to prepend new bookings and show live notifications.
7. In `CustomerDashboard.jsx`, subscribe to `booking:statusUpdated` to update booking statuses in real time and display a live update banner.

## 5. Program / Implementation Details
- `client/`: Complete SEWORA React frontend from EXP 6 enhanced with `src/services/socket.js` and real-time listeners in `CustomerDashboard.jsx` and `TailorDashboard.jsx`.
- `server/`: Complete Express + Mongoose backend from EXP 6 enhanced with Socket.IO in `server.js` and event emissions in `controllers/bookingController.js`.
- `Output Screenshots/`: Folder reserved for actual runtime screenshots.

## 6. Output
- **Socket.IO Server & Tailor Dashboard (`http://localhost:5173/tailor/dashboard`):** Registered tailor `Divya Tailor` (`Divya Bridal Boutique`) and connected the Tailor Dashboard to the Express + Socket.IO server on port `5000` (`exp7_tailor_dashboard_realtime.png`).
- **Real-Time WebSocket Events Verified:**
  - `Socket.IO Connected: 7xYAkyvzK7X3iQi5AAAD`
  - `EVENT booking:new -> New Blouse booking from Kavya Ramesh! | ID: SEW-546762`
  - `EVENT booking:statusUpdated -> Order SEW-546762 status updated to "Booking Confirmed". | Status: Booking Confirmed`
- Changes are emitted immediately over WebSockets without requiring a manual page refresh.

## 7. Result
Real-time WebSocket communication using Socket.IO was successfully integrated into the complete SEWORA MERN application while preserving all pages, authentication, and database functionality from EXP 5 and EXP 6.
