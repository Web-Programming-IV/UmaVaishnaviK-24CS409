# EXPERIMENT 02

## Title

Building REST APIs with Express.js and MongoDB for SEWORA – Smart Tailor Booking & Workload Management System.

## Aim

To design and implement RESTful APIs using Express.js and MongoDB (via Mongoose) for managing users, tailor profiles, tailoring services, and stitching bookings in the SEWORA application.

## Algorithm

1. Start the Express server and connect to MongoDB using Mongoose.
2. Define Mongoose schemas and models for `User`, `TailorProfile`, `Service`, and `Booking`.
3. Create controller functions to handle CRUD operations (`POST`, `GET`, `PUT`, `DELETE`) for tailors, services, and bookings.
4. Validate incoming request payloads and check for valid MongoDB ObjectIds (`mongoose.isValidObjectId`).
5. Handle missing records (`404 Not Found`) and validation/cast errors (`400 Bad Request`) via centralized error-handling middleware.
6. Define Express router modules for `/api/tailors`, `/api/services`, and `/api/bookings` and mount them in `server.js`.
7. Test all CRUD endpoints against MongoDB and verify HTTP status codes and JSON responses.
8. Stop the server after verification.

## Software Required

- MongoDB
- Node.js
- Express.js
- Mongoose
- React.js
- Visual Studio Code
- Web Browser / Postman

## Program

The backend REST API implementation is organized inside [server/](server):

- **Database Connection:** [server/config/db.js](server/config/db.js)
- **Mongoose Models:**
  - [server/models/User.js](server/models/User.js) – Customer and tailor user accounts with `bcryptjs` password hashing.
  - [server/models/TailorProfile.js](server/models/TailorProfile.js) – Tailor shop/home-based details, experience, services offered, `workingHours`, `dailyCapacity`, `bufferHours`, and `profileImage`.
  - [server/models/Service.js](server/models/Service.js) – Tailoring services with `garmentType`, `price`, `estimatedStitchingHours`, and `description`.
  - [server/models/Booking.js](server/models/Booking.js) – Stitching bookings with auto-generated `bookingId`, `expectedDeliveryDate`, `estimatedHours`, `amount`, and order `status`.
- **Controllers & Routes:**
  - [server/controllers/tailorController.js](server/controllers/tailorController.js) & [server/routes/tailorRoutes.js](server/routes/tailorRoutes.js)
  - [server/controllers/serviceController.js](server/controllers/serviceController.js) & [server/routes/serviceRoutes.js](server/routes/serviceRoutes.js)
  - [server/controllers/bookingController.js](server/controllers/bookingController.js) & [server/routes/bookingRoutes.js](server/routes/bookingRoutes.js)
- **Middleware & Entry Point:** [server/middleware/authMiddleware.js](server/middleware/authMiddleware.js) and [server/server.js](server/server.js).

### Implemented REST API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/tailors` | Create a tailor profile |
| `GET` | `/api/tailors` | Retrieve all tailors (supports `?search`, `?location`, `?tailorType`, `?service`) |
| `GET` | `/api/tailors/:id` | Retrieve one tailor and their services |
| `PUT` | `/api/tailors/:id` | Update a tailor profile |
| `DELETE` | `/api/tailors/:id` | Delete a tailor profile |
| `POST` | `/api/services` | Add a tailoring service |
| `GET` | `/api/services` | Retrieve services (supports `?tailorId`, `?garmentType`) |
| `GET` | `/api/services/:id` | Retrieve one service |
| `PUT` | `/api/services/:id` | Update a service |
| `DELETE` | `/api/services/:id` | Delete a service |
| `POST` | `/api/bookings` | Create a stitching booking |
| `GET` | `/api/bookings` | Retrieve bookings (supports `?customerId`, `?tailorId`, `?status`) |
| `GET` | `/api/bookings/:id` | Retrieve one booking |
| `PUT` | `/api/bookings/:id` | Update booking details or order status |
| `DELETE` | `/api/bookings/:id` | Delete a booking |

## Output

All CRUD operations were executed against live MongoDB (`127.0.0.1:27017`):
- `POST /api/tailors` / `POST /api/auth/register` → `201 Created`
- `GET /api/tailors`, `GET /api/tailors/:id` → `200 OK`
- `PUT /api/tailors/:id` → `200 OK`
- `POST /api/services`, `GET /api/services` → `201 Created` / `200 OK`
- `POST /api/bookings`, `GET /api/bookings`, `PUT /api/bookings/:id`, `DELETE /api/bookings/:id` → `201 Created` / `200 OK`
- Invalid ObjectId → `400 Bad Request`; Missing record → `404 Not Found`

### 1. GET – Retrieve Tailors (`/api/tailors`)
![GET Tailors](screenshots/get-tailors.png)

### 2. GET – Retrieve Services (`/api/services`)
![GET Services](screenshots/get-services.png)

### 3. GET – Retrieve Bookings (`/api/bookings`)
![GET Bookings](screenshots/get-bookings.png)

## Result

Thus, the RESTful APIs for managing tailors, tailoring services, and stitching bookings in the SEWORA application were successfully implemented using Express.js and MongoDB and verified with CRUD operations.

## Date of Submission

16/12/2026
