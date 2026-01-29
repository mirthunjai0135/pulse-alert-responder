# PulseAlert Backend API

A Node.js/Express backend for the PulseAlert Emergency Response System with real-time features using Socket.io.

## Features

- 🔐 **Authentication**: JWT-based auth with user and doctor registration
- 👨‍⚕️ **Doctor Management**: Profile, availability, location tracking
- 🚨 **Emergency Handling**: Create, accept, track, and complete emergencies
- 📍 **Geospatial Queries**: Find nearby available doctors using MongoDB geospatial indexes
- ⚡ **Real-time Updates**: Socket.io for live emergency tracking and notifications
- 🚑 **Ambulance Dispatch**: Automatic dispatch for high-priority emergencies

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.io
- **Validation**: express-validator

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your MongoDB connection string:
   ```env
   MONGODB_URI=mongodb://localhost:27017/pulse-alert
   JWT_SECRET=your-secret-key-here
   ```

5. Seed the database (optional):
   ```bash
   npm run seed
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

The server will start at `http://localhost:5000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/register/doctor` | Register as doctor |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/password` | Update password |
| POST | `/api/auth/logout` | Logout |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List all doctors |
| GET | `/api/doctors/nearby` | Find nearby doctors |
| GET | `/api/doctors/:id` | Get doctor details |
| PUT | `/api/doctors/availability` | Toggle availability |
| PUT | `/api/doctors/location` | Update location |
| PUT | `/api/doctors/profile` | Update profile |

### Emergencies
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/emergencies` | Create emergency |
| GET | `/api/emergencies` | List emergencies |
| GET | `/api/emergencies/:id` | Get emergency details |
| PUT | `/api/emergencies/:id/accept` | Doctor accepts |
| PUT | `/api/emergencies/:id/decline` | Doctor declines |
| PUT | `/api/emergencies/:id/status` | Update status |
| PUT | `/api/emergencies/:id/cancel` | Cancel emergency |
| POST | `/api/emergencies/:id/rate` | Rate response |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/notifications` | Update settings |

## Socket.io Events

### Client → Server
- `emergency:join` - Join emergency room
- `emergency:leave` - Leave emergency room
- `doctor:online` - Doctor goes online
- `doctor:offline` - Doctor goes offline
- `doctor:locationUpdate` - Update doctor location
- `emergency:message` - Send message in emergency

### Server → Client
- `emergency:new` - New emergency alert
- `emergency:created` - Emergency created
- `emergency:accepted` - Doctor accepted
- `emergency:taken` - Emergency taken by another doctor
- `emergency:statusUpdated` - Status changed
- `emergency:cancelled` - Emergency cancelled
- `doctor:statusChanged` - Doctor availability changed
- `doctor:locationUpdated` - Doctor location updated

## Test Accounts

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@pulsealert.com | admin123 |
| Doctor | sarah.chen@hospital.com | doctor123 |
| Doctor | michael.roberts@hospital.com | doctor123 |
| User | john.doe@email.com | user123 |

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js       # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── doctor.controller.js
│   │   ├── emergency.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── error.middleware.js
│   │   └── validation.middleware.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Emergency.model.js
│   │   └── index.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── doctor.routes.js
│   │   ├── emergency.routes.js
│   │   └── user.routes.js
│   ├── seeders/
│   │   └── seed.js           # Database seeder
│   ├── socket/
│   │   └── socket.js         # Socket.io handlers
│   └── server.js             # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## License

MIT
