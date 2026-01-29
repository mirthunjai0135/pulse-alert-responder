# PulseAlert - Emergency Medical Response System

A full-stack emergency response application that connects users with verified nearby doctors during medical emergencies.

![PulseAlert](https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=1200&h=400&fit=crop)

## ✨ Features

### For Users
- 🆘 **One-Touch SOS** - Hold the SOS button to instantly create an emergency
- 📍 **GPS Location Sharing** - Automatic location detection and sharing
- 👨‍⚕️ **Real-time Doctor Tracking** - See nearby doctors and track their arrival
- 🚑 **Ambulance Integration** - Automatic dispatch for critical emergencies
- ⭐ **Rating System** - Rate your experience after resolution

### For Doctors
- 📱 **Real-time Alerts** - Receive instant notifications for nearby emergencies
- 🗺️ **Geospatial Matching** - Only get alerts within your coverage area
- 🔔 **Availability Toggle** - Go online/offline with one switch
- 📊 **Dashboard Analytics** - Track your response stats and ratings

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** + **shadcn/ui** for beautiful UI
- **Socket.io Client** for real-time updates
- **Axios** for API communication

### Backend
- **Node.js** + **Express.js**
- **MongoDB** with Mongoose
- **Socket.io** for real-time communication
- **JWT** for authentication
- **bcryptjs** for password hashing

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pulse-alert-responder-main
```

### 2. Set Up Backend

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Edit .env with your MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/pulse-alert

# Seed the database with sample data
npm run seed

# Start the backend server
npm run dev
```

The backend will run at `http://localhost:5000`

### 3. Set Up Frontend

```bash
# Navigate to frontend (project root)
cd ..

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run at `http://localhost:5173`

## 📝 Test Accounts

After seeding the database, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@pulsealert.com | admin123 |
| Doctor | sarah.chen@hospital.com | doctor123 |
| Doctor | michael.roberts@hospital.com | doctor123 |
| User | john.doe@email.com | user123 |

## 🔗 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/register/doctor` | Register doctor |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Doctors
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/doctors` | List all doctors |
| GET | `/api/doctors/nearby` | Find nearby available doctors |
| PUT | `/api/doctors/availability` | Toggle availability |
| PUT | `/api/doctors/location` | Update location |

### Emergencies
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/emergencies` | Create emergency |
| GET | `/api/emergencies` | List emergencies |
| GET | `/api/emergencies/:id` | Get single emergency |
| PUT | `/api/emergencies/:id/accept` | Doctor accepts |
| PUT | `/api/emergencies/:id/status` | Update status |
| PUT | `/api/emergencies/:id/cancel` | Cancel emergency |
| POST | `/api/emergencies/:id/rate` | Rate response |

## 🔌 Socket.io Events

### Client Events (Emit)
- `emergency:join` - Join emergency room
- `emergency:leave` - Leave emergency room
- `doctor:online` - Doctor goes online
- `doctor:offline` - Doctor goes offline
- `doctor:locationUpdate` - Update doctor location
- `emergency:message` - Send chat message

### Server Events (Listen)
- `emergency:new` - New emergency alert
- `emergency:accepted` - Doctor accepted emergency
- `emergency:taken` - Emergency assigned to another doctor
- `emergency:statusUpdated` - Status changed
- `emergency:cancelled` - Emergency cancelled
- `emergency:newMessage` - New chat message
- `doctor:statusChanged` - Doctor availability changed

## 📁 Project Structure

```
pulse-alert-responder-main/
├── backend/
│   ├── src/
│   │   ├── config/        # Database configuration
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API routes
│   │   ├── seeders/       # Database seeders
│   │   ├── socket/        # Socket.io handlers
│   │   └── server.js      # Entry point
│   └── package.json
├── src/
│   ├── components/        # React components
│   ├── contexts/          # Auth context
│   ├── hooks/             # Custom hooks
│   ├── lib/               # API client, utilities
│   ├── pages/             # Page components
│   ├── services/          # API services
│   └── App.tsx            # Root component
├── package.json
└── README.md
```

## 🔒 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/pulse-alert
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🎯 Usage Flow

### User Flow
1. Open the app and click the SOS button
2. Hold for 1.5 seconds to activate
3. Emergency is created with your location
4. Nearby doctors are notified
5. Track the doctor's response in real-time
6. Rate the experience after resolution

### Doctor Flow
1. Register and get verified
2. Toggle availability switch
3. Receive emergency notifications
4. Accept emergencies within coverage area
5. Navigate to patient location
6. Update status as you progress

## 📄 License

MIT License - feel free to use this project for learning or as a starting point for your own applications.

---

Built with ❤️ for saving lives
