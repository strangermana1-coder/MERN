# Jobnest - Job Matching Platform

A MERN stack web application that matches job seekers with employers based on skills, preferences, and cultural fit.

## Features

### For Job Seekers
- Create profile with skills, experience, and preferences
- Upload resume and cover letter
- Take personality assessment for cultural fit
- View matched job openings
- Apply for jobs
- Connect with other users and send messages

### For Employers
- Create company profile with culture and values
- Post job openings
- View matched candidates
- Connect with job seekers

## Tech Stack

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn package manager

### Step-by-Step Setup

#### 1. Clone or Download the Project
Make sure you have all the files in your workspace.

#### 2. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in the backend directory with the following content:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/jobnest
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

**Note:** 
- If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string
- Change `JWT_SECRET` to a strong random string for production

Start MongoDB (if using local installation):
- Windows: Make sure MongoDB service is running
- Mac/Linux: `mongod` or start MongoDB service

Start the backend server:
```bash
npm run dev
```

The backend should now be running on `http://localhost:3000`

#### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in the frontend directory:
```
REACT_APP_API_URL=http://localhost:3000/api/v1
```

Start the frontend development server:
```bash
npm start
```

The frontend should open automatically in your browser at `http://localhost:3000` (Note: This might conflict with backend port - React will ask to use a different port like 3001)

### Quick Start Guide

1. **Start MongoDB** (if using local installation)
2. **Start Backend**: `cd backend && npm run dev`
3. **Seed Database** (Optional): `cd backend && npm run seed` (in a new terminal)
   - This creates test users, jobs, connections, and messages
   - See test accounts below
4. **Start Frontend**: `cd frontend && npm start` (in a new terminal)
5. **Open Browser**: Navigate to `http://localhost:3000` (or the port shown in terminal)
6. **Login or Sign Up**: 
   - Use test accounts (if seeded) OR
   - Create a new account as either a Job Seeker or Employer
7. **Create Profile**: Complete your profile after signing up (if new user)
8. **Explore**: Browse jobs, connect with users, send messages!

### Test Accounts (After Running Seed Script)

**Job Seekers:**
- Email: `john.doe@example.com` / Password: `password123`
- Email: `jane.smith@example.com` / Password: `password123`
- Email: `mike.johnson@example.com` / Password: `password123`

**Employers:**
- Email: `hr@techcorp.com` / Password: `password123`
- Email: `recruiter@energysolutions.com` / Password: `password123`
- Email: `hiring@greenpower.com` / Password: `password123`

**Note:** The seed script creates:
- 3 job seeker profiles with skills and preferences
- 3 employer profiles with company information
- 5 job postings
- Connections between users
- Sample conversations/messages

## API Documentation

Base URL: `http://localhost:3000/api/v1`

See `backend/README.md` for detailed API documentation.

## Project Structure

```
jobnest/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   └── App.js
    └── public/
```

## License

MIT

