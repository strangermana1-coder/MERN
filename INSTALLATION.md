# Installation Guide - Jobnest

This guide will help you set up the Jobnest application from scratch.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (version 14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **MongoDB**
   - **Option A**: Local Installation
     - Download from: https://www.mongodb.com/try/download/community
     - Follow installation instructions for your operating system
   - **Option B**: MongoDB Atlas (Cloud - Recommended for beginners)
     - Sign up at: https://www.mongodb.com/cloud/atlas
     - Create a free cluster
     - Get connection string

## Step 1: Backend Setup

### 1.1 Navigate to Backend Directory

Open your terminal/command prompt and navigate to the backend folder:

```bash
cd backend
```

### 1.2 Install Dependencies

Install all required npm packages:

```bash
npm install
```

This will install:
- express (web framework)
- mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- dotenv (environment variables)
- cors (cross-origin resource sharing)
- multer (file uploads)

### 1.3 Create Environment File

Create a file named `.env` in the `backend` directory with the following content:

```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/jobnest
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

**Important Notes:**
- For **MongoDB Atlas**: Replace `MONGODB_URI` with your Atlas connection string
  - Example: `mongodb+srv://username:password@cluster.mongodb.net/jobnest`
- For **Local MongoDB**: Keep `mongodb://localhost:27017/jobnest`
- **Change JWT_SECRET** to a random string for security (e.g., use an online generator)

### 1.4 Start MongoDB (Local Installation Only)

If you're using local MongoDB:

**Windows:**
- MongoDB usually runs as a service automatically
- If not, start it manually from Services or run: `mongod`

**Mac/Linux:**
- Start MongoDB: `mongod` or `sudo systemctl start mongod`

**MongoDB Atlas:**
- No local setup needed, just use your connection string

### 1.5 Start Backend Server

Run the development server:

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server is running on port 3000
📡 API Base URL: http://localhost:3000/api/v1
```

Keep this terminal open while working on the application.

## Step 2: Frontend Setup

### 2.1 Open New Terminal

Open a **new terminal/command prompt** window (keep the backend terminal running).

### 2.2 Navigate to Frontend Directory

```bash
cd frontend
```

### 2.3 Install Dependencies

```bash
npm install
```

This will install:
- react (UI library)
- react-dom (React rendering)
- react-router-dom (routing)
- axios (HTTP client)

### 2.4 Create Environment File

Create a file named `.env` in the `frontend` directory:

```
REACT_APP_API_URL=http://localhost:3000/api/v1
```

**Note:** If your backend runs on a different port, update this URL accordingly.

### 2.5 Start Frontend Server

```bash
npm start
```

The React development server will start and automatically open your browser at `http://localhost:3000` (or another port if 3000 is occupied).

## Step 3: Verify Installation

### 3.1 Backend Verification

- Check terminal for: "Server is running on port 3000"
- Visit: `http://localhost:3000/api/v1/health`
- Should see: `{"message":"Jobnest API is running!","status":"OK"}`

### 3.2 Frontend Verification

- Browser should open automatically
- You should see the Jobnest home page
- No console errors in browser developer tools

## Step 4: First Use

1. **Sign Up**: Click "Sign Up" on the homepage
2. **Choose Role**: Select "Job Seeker" or "Employer"
3. **Create Account**: Enter email and password
4. **Create Profile**: Complete your profile after signup
5. **Explore**: Browse jobs, connect with users, send messages!

## Troubleshooting

### Backend Issues

**"MongoDB connection error"**
- Check if MongoDB is running
- Verify MONGODB_URI in `.env` file
- For Atlas: Check if IP address is whitelisted

**"Port 3000 already in use"**
- Change PORT in backend `.env` file
- Update REACT_APP_API_URL in frontend `.env` accordingly

**"Cannot find module" errors**
- Run `npm install` again in backend directory
- Delete `node_modules` folder and run `npm install`

### Frontend Issues

**"Cannot connect to API"**
- Verify backend is running
- Check REACT_APP_API_URL in frontend `.env`
- Check CORS settings if backend and frontend on different ports

**"Port conflict"**
- React will ask to use a different port (usually 3001)
- Click "Yes" when prompted

**"npm start fails"**
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then `npm install`

## Development Tips

1. **Always keep backend running** while developing
2. **Use browser DevTools** (F12) to check for errors
3. **Check terminal logs** for backend errors
4. **Restart servers** if you make changes to environment variables

## Next Steps

- Read the `README.md` for feature overview
- Check `backend/README.md` for API documentation
- Explore the codebase to understand the structure

## Support

If you encounter issues:
1. Check error messages in terminal/browser console
2. Verify all prerequisites are installed
3. Ensure MongoDB is running (if using local installation)
4. Double-check `.env` files have correct values

Happy coding! 🚀


