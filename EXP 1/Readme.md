# EXPERIMENT 01

## Title

Development of SEWORA – Smart Tailor Booking System using React.js.

## Aim

To develop the frontend interface of the SEWORA Smart Tailor Booking System using React.js, including a landing page, customer login page and customer registration page.

## Algorithm

1. Start the application.
2. Create the SEWORA landing page using React.js.
3. Design the customer login page.
4. Design the customer registration page.
5. Create reusable React components.
6. Apply CSS styling to improve the user interface.
7. Configure navigation between the pages.
8. Run the application using the development server.
9. Verify the landing, login and registration pages in the browser.
10. Stop the application.

## Software Required

- MongoDB
- Node.js
- Express.js
- React.js
- Visual Studio Code
- Web Browser

## Program

Develop the SEWORA frontend using React.js.

The application consists of the following pages:

1. **Landing Page:** Displays the SEWORA introduction and provides navigation to login and registration ([Home.jsx](client/src/pages/Home.jsx)).
2. **Login Page:** Provides an interface for existing customers to enter their login credentials ([Login.jsx](client/src/pages/Login.jsx)).
3. **Registration Page:** Provides a form for new customers to enter their details and register ([Register.jsx](client/src/pages/Register.jsx)).

Reusable React components ([Navbar.jsx](client/src/components/Navbar.jsx), [Footer.jsx](client/src/components/Footer.jsx)) are used to organize the application, [App.jsx](client/src/App.jsx) configures routing with `react-router-dom`, and CSS files in [client/src/styles](client/src/styles) style the pages.

The Express backend ([server/server.js](server/server.js)) connects to MongoDB via Mongoose ([server/config/db.js](server/config/db.js)) and exposes `GET /api/health`, which the React landing page fetches and displays as a live MERN connection status indicator.

## Output

### 1. SEWORA Landing Page
![SEWORA Landing Page](screenshots/landing-page.png)

### 2. Customer Login Page
![Customer Login Page](screenshots/login-page.png)

### 3. Customer Registration Page
![Customer Registration Page](screenshots/register-page.png)

## Result

Thus, the SEWORA Smart Tailor Booking System frontend, including the landing page, customer login page and customer registration page, was developed successfully using React.js.

## Date of Submission

16/12/2026
