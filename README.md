# SEWORA – Smart Tailor Booking & Workload Management System

## About the Project

SEWORA is a smart tailoring platform built on the MERN stack (MongoDB, Express.js, React.js, Node.js) that connects customers with nearby tailoring shops and home-based tailors. Customers can discover tailors, save body measurements in a Measurement Passport, book stitching services with workload-based realistic delivery estimates, and track order milestones. Tailors can manage booking requests, daily stitching capacity, order statuses, and service pricing.

## Technologies Used

- MongoDB & Mongoose
- Express.js
- React.js & React Router
- Node.js
- JSON Web Token (JWT) & `bcryptjs`
- Axios & Lucide React

## Experiments

Each experiment folder is self-contained with its own `client/`, `server/`, `screenshots/`, and `Readme.md`:

1. [EXP 1 – Introduction to MERN Stack](24CS409-%20Web%20Programming%20IV/EXP%201/Readme.md)
2. [EXP 2 – Building REST APIs with Express.js and MongoDB](24CS409-%20Web%20Programming%20IV/EXP%202/Readme.md)
3. [EXP 3 – Building the Frontend with React](24CS409-%20Web%20Programming%20IV/EXP%203/Readme.md)
4. [EXP 4 – User Authentication with JWT](24CS409-%20Web%20Programming%20IV/EXP%204/Readme.md)
5. [EXP 5 – Form Validation and Error Handling in React](24CS409-%20Web%20Programming%20IV/EXP%205/Readme.md)

## Main Features

- Customer & Tailor JWT Authentication with Role-Based Access Control
- Tailor Discovery with Search, Filters, and Sorting
- Stitching Service & Pricing Management
- Smart Booking with Workload-Based Delivery Estimation
- Measurement Passport (Blouse, Chudithar, Salwar, Custom Dress, Pants)
- 7-Stage Order Milestone Tracking

## Local Execution Instructions (Windows PowerShell)

Pick any experiment folder (`EXP 1` through `EXP 5`) and run its backend and frontend in two separate terminals:

1. **Ensure MongoDB is running** locally on `127.0.0.1:27017` (or configure `MONGO_URI` in `server/.env` using `server/.env.example`).
2. **Start the Express Backend:**
   ```powershell
   cd "24CS409- Web Programming IV\EXP 5\server"
   npm install
   npm start
   ```
   Backend runs at `http://localhost:5000`.
3. **Start the React Frontend:**
   ```powershell
   cd "24CS409- Web Programming IV\EXP 5\client"
   npm install
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.
4. **Stop the Servers:** Press `Ctrl + C` in each terminal.

## Live Demo

To be added after future deployment.
