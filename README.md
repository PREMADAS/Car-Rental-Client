# 🚗 Car Rental Platform

A modern, full-stack car rental platform that makes renting and managing cars simple, convenient, and secure. Users can explore available vehicles, book their preferred cars, and complete payments online. Car owners can manage their listed vehicles and monitor customer bookings through a dedicated dashboard.

## 🌐 Live Links

- Frontend: https://car-rental-platform-client.vercel.app/
- Backend API: https://car-rental-server-phi-rosy.vercel.app/

## 📌 Project Overview

The Car Rental Platform is a full-stack web application designed to connect customers with car owners. It provides a user-friendly interface for browsing cars, making reservations, and managing bookings.

The platform also offers role-based dashboards, allowing car owners to manage their vehicles and bookings while administrators can oversee platform activities.

The main goal of this project is to provide a smooth and reliable car rental experience through a centralized online platform.

## 👥 User Roles

The platform supports three primary roles:

### 1. User (Customer)
- Register and log in securely.
- Browse all available rental cars.
- Explore car details and pricing.
- Book cars by selecting rental dates.
- Choose whether a driver is required.
- Add special booking instructions.
- Complete online payments.
- View and manage their bookings.

### 2. Owner
- Access a dedicated Owner Dashboard.
- View an overview of their listed cars and bookings.
- Add new cars to the platform.
- View all their listed vehicles.
- Update existing car information.
- Manage customer bookings.
- Monitor booking and rental activities.

### 3. Admin
- Access the administrative section.
- Manage and monitor platform activities.
- Oversee users, owners, cars, and bookings.

## ✨ Key Features

- **Authentication System:** Secure email and password authentication with Google login.
- **Role-Based Access Control:** Separate access and dashboards for Users, Owners, and Admins.
- **Car Exploration:** Browse and explore available rental vehicles.
- **Car Details:** View detailed information, specifications, seating capacity, and rental prices.
- **Booking System:** Book cars with preferred start and end dates.
- **Driver Selection:** Choose whether a driver is needed.
- **Online Payment:** Secure payment integration using Stripe Checkout.
- **User Dashboard:** View personal booking information.
- **Owner Dashboard:** Manage vehicles and monitor booking activities.
- **Car Management:** Add, update, and manage listed vehicles.
- **Responsive Design:** User-friendly interface across different screen sizes.
- **Protected Routes:** Restrict access to authorized users based on their roles.

## 🛠️ Technologies Used

### Frontend
- Next.js
- React.js
- JavaScript
- Tailwind CSS
- HTML5
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- REST API

### Authentication & Payment
- JSON Web Token (JWT)
- bcrypt
- Google OAuth
- Stripe Checkout

### Deployment
- Vercel

## 🔐 Admin Login

Use the following credentials to access the Admin Dashboard:

- Admin Email: [emi123@gmail.com]
- Password: [Emi1234]


## Owner Login
- Owner Email: [shreya98@gmail.com]
- Password: [Shreya1234]

## 🎨 Design Decision

**Decision: Role-Based Dashboard Architecture**

I chose to implement separate dashboards for Users and Owners instead of providing a single dashboard for everyone.

**Reason:**

Different users have different responsibilities on a car rental platform. Customers mainly need to manage their bookings, while car owners need tools to manage vehicles and monitor reservations.

Separating dashboards makes the application easier to navigate, improves the user experience, and ensures that users only access the features relevant to their roles.

Additionally, protected routes and backend role verification help maintain secure access to role-specific functionalities.

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone [Your GitHub Repository URL]
```

### 2. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Create a `.env.local` file in the frontend root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the backend root directory:

```env
PORT=5000
DB_USER=your_mongodb_username
DB_PASS=your_mongodb_password
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
GOOGLE_CLIENT_ID=your_google_client_id
```

Start the backend server:

```bash
npm start
```

## 🚀 Future Improvements

- Real-time booking notifications.
- Advanced car search and filtering.
- Booking cancellation and refund management.
- Customer reviews and ratings.
- Enhanced analytics for owners and administrators.

## 👩‍💻 Developer

Developed as a full-stack web development project using the MERN ecosystem with Next.js.

**Thank you for visiting this project!**