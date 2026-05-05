# RideSmart – Smart Intercity Bus Seat Booking System

RideSmart is a production-ready, single-company bus booking system designed for intercity travel in Sri Lanka. It features a modern React frontend, a robust Node.js/Express backend, and a MySQL database.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Framer Motion, React Hot Toast.
- **Backend**: Node.js, Express.js, JWT, Bcrypt, MySQL.
- **Database**: MySQL (relational schema).
- **Features**: PDF Ticket generation with QR Codes.

## Project Structure
- `/backend`: Express API, MVC architecture, Database migrations and seeds.
- `/frontend`: React application, tailwind design system, role-based routing.

## Setup Instructions

### 1. Database Setup
1. Open your MySQL client (e.g., MySQL Workbench or Command Line).
2. Execute the commands in `backend/database/schema.sql` to create the database and tables.
3. Configure your `.env` file in the `/backend` folder (see below).

### 2. Backend Setup
1. Navigate to the `/backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file based on `.env.example` and provide your MySQL credentials.
4. Run the seed script to populate Sri Lanka cities and sample data:
   `node database/seed.js`
5. Start the server: `npm run dev` (uses nodemon) or `node index.js`

### 3. Frontend Setup
1. Navigate to the `/frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the Vite dev server: `npm run dev`
4. Access the app at `http://localhost:5173`

## Sample Credentials (after seeding)
- **Admin**: `admin@ridesmart.com` / `admin123`
- **Operator**: `operator@ridesmart.com` / `operator123`
- **Passenger**: Create a new account via the Register page.

## Features Checklist
- [x] Search route by From/To + Date.
- [x] Searchable dropdowns for Sri Lanka locations.
- [x] Interactive visual seat map.
- [x] Online booking flow with payment simulation.
- [x] Downloadable PDF tickets with QR codes.
- [x] Passenger Dashboard with 1-hour cancellation rule.
- [x] Operator Dashboard (Schedules & Passenger Manifest).
- [x] Admin Dashboard (Revenue Reports & User Management).
- [x] Responsive design for Mobile and Desktop.
