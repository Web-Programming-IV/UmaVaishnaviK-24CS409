# Experiment 9: Advanced Data Operations with MongoDB

## 1. Experiment Title
Advanced MongoDB Data Operations (CRUD, Search, Filter, Sort, Pagination & Aggregation) in **SEWORA – Smart Tailor Booking & Workload Management System** (continued from EXP 8).

## 2. Aim
To implement advanced MongoDB query operations using Mongoose in the SEWORA backend, including full CRUD, keyword search, status and garment-type filtering, sorting, pagination, and aggregation pipelines for booking statistics.

## 3. Software Requirements
- **Frontend:** React 18, Vite 6, React Router 7, Axios, Socket.IO Client, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8, Socket.IO, JWT, bcryptjs, CORS, dotenv
- **Database:** MongoDB
- **Tools:** VS Code, Postman / Browser

## 4. Algorithm
1. Extend `GET /api/bookings` in `server/controllers/bookingController.js` to accept query parameters:
   - `search`: case-insensitive `$regex` across `bookingId`, `garmentType`, `fabricType`, and `instructions`.
   - `status` & `garmentType`: exact/regex filters.
   - `sortBy` (`createdAt`, `bookingDate`, `expectedDeliveryDate`, `amount`) and `order` (`asc`/`desc`).
   - `page` and `limit` using Mongoose `.skip()` and `.limit()` with `Booking.countDocuments()`.
2. Create `GET /api/bookings/stats/summary` using `Booking.aggregate()` with `$match` and `$group` to compute total bookings, total revenue, total stitching hours, and booking counts grouped by `status`.
3. Preserve all CRUD endpoints (`POST /api/bookings`, `GET /api/bookings/:id`, `PUT /api/bookings/:id`, `DELETE /api/bookings/:id`) and Socket.IO broadcasts from EXP 7–8.

## 5. Program / Implementation Details
- `server/controllers/bookingController.js`: Implements search, filtering, sorting, pagination, and `getBookingStats` aggregation.
- `server/routes/bookingRoutes.js`: Exposes `GET /api/bookings/stats/summary` alongside existing CRUD routes.
- `client/`: Complete SEWORA React application continued from EXP 8.
- `Output Screenshots/`: Contains output screenshots.

## 6. Output
- **Search, Filter, Sort & Pagination (`GET /api/bookings?search=Blouse&status=Pending&sortBy=amount&order=desc&page=1&limit=5`):** Returned `success: true`, `count: 3`, `total: 3`, and `pagination: { total: 3, page: 1, limit: 5, totalPages: 1 }` (`exp9_search_filter_sort_pagination.png`).
- **MongoDB Aggregation Pipeline (`GET /api/bookings/stats/summary`):** Returned `totalBookings: 7`, `totalRevenue: 4800`, `totalHours: 16`, and `byStatus` counts (`Pending: 4`, `Booking Confirmed: 1`, `null: 2`) (`exp9_aggregation_results.png`).

## 7. Result
Advanced MongoDB operations including CRUD, search, filtering, sorting, pagination, and aggregation were successfully implemented in the SEWORA application.
