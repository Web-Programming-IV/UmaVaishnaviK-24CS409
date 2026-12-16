# EXPERIMENT 03

## Title

Building the Interactive Frontend with React.js for SEWORA – Smart Tailor Booking & Workload Management System.

## Aim

To develop the interactive React.js frontend for SEWORA—including Explore Tailors, Tailor Details, Book Stitching Service (with workload-based delivery estimation), Customer Dashboard, Tailor Dashboard, Order Tracking, and Measurement Passport—and integrate it with the Express + MongoDB backend APIs.

## Algorithm

1. Create an Axios API service layer ([seworaApi.js](client/src/services/seworaApi.js)) reusing the configured `api` instance from [authService.js](client/src/services/authService.js).
2. Implement the `Measurement` Mongoose model, controller, and protected routes on the backend, along with workload-based delivery estimation (`computeWorkloadSummary` and `GET /api/tailors/:id/availability`).
3. Create reusable layout styles in [Dashboard.css](client/src/styles/Dashboard.css) and update [Navbar.jsx](client/src/components/Navbar.jsx) with navigation to Explore Tailors and role-based Dashboards.
4. Build the React pages:
   - `ExploreTailors.jsx` with search, service/price/tailor-type filters, and sorting.
   - `TailorDetails.jsx` showing tailor capacity, services, and pricing.
   - `BookService.jsx` with design image upload, saved measurement selection, and workload-safe delivery date estimation.
   - `CustomerDashboard.jsx` and `TailorDashboard.jsx` for booking, workload, and service management.
   - `OrderTracking.jsx` displaying the 7-stage stitching milestone tracker.
   - `MeasurementPassport.jsx` for saving and editing garment measurements.
5. Configure React Router routes in [App.jsx](client/src/App.jsx).
6. Build and test the integrated frontend and backend locally.

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- React Router
- Axios
- Visual Studio Code
- Web Browser

## Program

- **Backend Additions (`server/`):**
  - [server/models/Measurement.js](server/models/Measurement.js)
  - [server/controllers/measurementController.js](server/controllers/measurementController.js) & [server/routes/measurementRoutes.js](server/routes/measurementRoutes.js)
  - Workload-based delivery estimation in [server/controllers/tailorController.js](server/controllers/tailorController.js) and capacity check in [server/controllers/bookingController.js](server/controllers/bookingController.js)
- **Frontend Pages & Services (`client/src/`):**
  - [client/src/services/seworaApi.js](client/src/services/seworaApi.js)
  - [client/src/pages/ExploreTailors.jsx](client/src/pages/ExploreTailors.jsx)
  - [client/src/pages/TailorDetails.jsx](client/src/pages/TailorDetails.jsx)
  - [client/src/pages/BookService.jsx](client/src/pages/BookService.jsx)
  - [client/src/pages/CustomerDashboard.jsx](client/src/pages/CustomerDashboard.jsx)
  - [client/src/pages/TailorDashboard.jsx](client/src/pages/TailorDashboard.jsx)
  - [client/src/pages/OrderTracking.jsx](client/src/pages/OrderTracking.jsx)
  - [client/src/pages/MeasurementPassport.jsx](client/src/pages/MeasurementPassport.jsx)
  - [client/src/styles/Dashboard.css](client/src/styles/Dashboard.css)

## Output

### 1. Explore Tailors Page
![Explore Tailors](screenshots/explore-tailors.png)

### 2. Tailor Details Page
![Tailor Details](screenshots/tailor-details.png)

### 3. Book Stitching Service Form
![Booking Form](screenshots/booking-form.png)

### 4. Order Tracking Milestones
![Order Tracking](screenshots/order-tracking.png)

## Result

Thus, the interactive SEWORA React.js frontend with tailor discovery, workload-based booking, dashboards, 7-stage order tracking, and Measurement Passport was successfully developed and integrated with the Express and MongoDB backend.

## Date of Submission

16/12/2026
