# EXPERIMENT 05

## Title

Form Validation and Error Handling in React.js for SEWORA.

## Aim

To implement client-side form validation, inline field error messages, loading states, and backend/network error handling across all forms in the SEWORA React application.

## Algorithm

1. Manage form state (`useState`), input changes (`onChange`), and form submission (`onSubmit`) across Registration, Login, Booking, Measurement Passport, and Tailor Service forms.
2. Validate required fields, minimum lengths (Full Name `>= 3` characters, Password `>= 8` characters), email format, 10-digit mobile numbers, password confirmation matching, positive numeric values (measurements, service price, stitching hours), and uploaded design image type/size (`<= 2 MB`).
3. Store field-level errors in `fieldErrors` / `serviceErrors` state and display inline validation messages directly beneath invalid inputs.
4. Clear field errors dynamically when the user edits the corresponding input.
5. Prevent invalid form submissions and disable submit buttons while requests are in flight (`loading` / `submitting` state).
6. Handle API and network errors cleanly using `try/catch/finally` and display backend validation messages in alert banners.

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- Axios
- Visual Studio Code
- Web Browser

## Program

Client-side validation and error handling are implemented in:

- [client/src/pages/Register.jsx](client/src/pages/Register.jsx) – Customer & Tailor registration validation (3+ char name, valid email, 10-digit mobile, 8+ char password, password match, role-specific shop/location/service checks).
- [client/src/pages/Login.jsx](client/src/pages/Login.jsx) – Email/password validation, loading state, and backend/network error alerts.
- [client/src/pages/BookService.jsx](client/src/pages/BookService.jsx) – Tailor, garment, fabric, date, workload-safe delivery date, and design image file validation.
- [client/src/pages/MeasurementPassport.jsx](client/src/pages/MeasurementPassport.jsx) – Profile name and positive numeric measurement validation.
- [client/src/pages/TailorDashboard.jsx](client/src/pages/TailorDashboard.jsx) – Tailor service name, positive price, positive stitching hours, and description validation.

## Output

### 1. Registration Form with Validation Support
![Registration Form](screenshots/exp5-register.png)

### 2. Login Form with Validation & Error Handling
![Login Form](screenshots/exp5-login.png)

> **Note:** To capture interactive inline validation states (e.g., empty submit, invalid email, password mismatch), open `http://localhost:5173/register` or `http://localhost:5173/login` and click **Submit** with invalid inputs.

## Result

Thus, comprehensive client-side form validation, inline error feedback, loading indicators, and backend/network error handling were successfully implemented and verified in the SEWORA React application.

## Date of Submission

16/12/2026
