# EXPERIMENT 04

## Title

User Authentication with JWT and Role-Based Access Control for SEWORA.

## Aim

To implement secure customer and tailor registration, login, JWT token verification, and role-based route protection in the SEWORA MERN application.

## Algorithm

1. Hash user passwords before saving in MongoDB using `bcryptjs` in [User.js](server/models/User.js).
2. Implement `registerUser`, `loginUser`, and `getMe` in [authController.js](server/controllers/authController.js) to validate inputs, check duplicate emails, verify passwords, and sign JWTs using `JWT_SECRET`.
3. Implement `protect` (Bearer token verification) and `authorizeRoles` (role-based access control) in [authMiddleware.js](server/middleware/authMiddleware.js).
4. Expose protected endpoints: `GET /api/auth/profile`, `GET /api/customer/dashboard`, and `GET /api/tailor/dashboard`.
5. Connect [Register.jsx](client/src/pages/Register.jsx) and [Login.jsx](client/src/pages/Login.jsx) to the backend via [authService.js](client/src/services/authService.js), store JWTs in `localStorage`/`sessionStorage`, and redirect users by role.
6. Create [ProtectedRoute.jsx](client/src/components/ProtectedRoute.jsx) and wrap protected dashboard, booking, and measurement routes in [App.jsx](client/src/App.jsx).
7. Store secrets in `.env` (excluded via `.gitignore`) and provide [server/.env.example](server/.env.example).

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- JSON Web Token (`jsonwebtoken`)
- `bcryptjs`
- Visual Studio Code
- Web Browser

## Program

- **Backend Authentication & RBAC:**
  - [server/models/User.js](server/models/User.js) – Password hashing pre-save hook and `matchPassword` method.
  - [server/controllers/authController.js](server/controllers/authController.js) – Registration, login, JWT issuance, and safe user response (password excluded).
  - [server/middleware/authMiddleware.js](server/middleware/authMiddleware.js) – `protect` and `authorizeRoles` middleware.
  - [server/routes/authRoutes.js](server/routes/authRoutes.js) & [server/routes/dashboardRoutes.js](server/routes/dashboardRoutes.js) – Protected profile and role-specific dashboard APIs.
  - [server/.env.example](server/.env.example) – Environment variable template.
- **Frontend Authentication & Protected Routes:**
  - [client/src/services/authService.js](client/src/services/authService.js) – Axios interceptor attaching `Authorization: Bearer <token>`.
  - [client/src/pages/Register.jsx](client/src/pages/Register.jsx) – Customer and Tailor registration connected to `/api/auth/register`.
  - [client/src/pages/Login.jsx](client/src/pages/Login.jsx) – Login connected to `/api/auth/login` with role-based redirection (`/customer/dashboard` vs `/tailor/dashboard`).
  - [client/src/components/ProtectedRoute.jsx](client/src/components/ProtectedRoute.jsx) & [client/src/App.jsx](client/src/App.jsx).

## Output

Verified against live MongoDB (`127.0.0.1:27017`):
- Customer & Tailor Registration (`201 Created`)
- Valid Login returning JWT without password hash (`200 OK`)
- Invalid Login (`401 Invalid email address or password`)
- Unauthenticated `/api/auth/profile` (`401 Not authorized, no token provided`)
- Authenticated `/api/auth/profile` (`200 OK`)
- Role-based `/api/customer/dashboard` and `/api/tailor/dashboard` (`200 OK` for matching role, `403 Access denied` for mismatched role)

### 1. Customer Registration
![Customer Registration](screenshots/customer-registration.png)

### 2. Tailor Registration
![Tailor Registration](screenshots/tailor-registration.png)

### 3. JWT Login Page
![Login Page](screenshots/login-page.png)

## Result

Thus, secure customer and tailor registration, login, JWT verification, and role-based protected routes were successfully implemented and verified in SEWORA.

## Date of Submission

16/12/2026
