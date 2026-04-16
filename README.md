# Thyroid Web App

A web application for thyroid condition analysis with data storage in MongoDB.

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Set up MongoDB Database

This application uses MongoDB Atlas (free cloud database) for data storage.

#### Step-by-step MongoDB Atlas Setup:

1. **Create MongoDB Atlas Account:**
   - Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
   - Click "Try Free" and create an account

2. **Create a Cluster:**
   - Choose "M0 Cluster" (free tier)
   - Select your preferred cloud provider and region
   - Click "Create Cluster" (takes 5-10 minutes)

3. **Set up Database Access:**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Enter username: `thyroiduser`
   - Enter password: `thyroidpass123` (or your choice)
   - Click "Add User"

4. **Configure Network Access:**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String:**
   - Go to "Clusters" and click "Connect"
   - Choose "Connect your application"
   - Copy the connection string

6. **Update Environment Variables:**
   - Open `backend/.env`
   - Replace the `MONGODB_URI` with your connection string
   - Example:
     ```
     MONGODB_URI=mongodb+srv://thyroiduser:thyroidpass123@cluster0.xxxxx.mongodb.net/thyroid-app?retryWrites=true&w=majority
     ```

### 3. Configure Email Settings

Update the email credentials in `backend/.env`:
- `EMAIL_USER`: Your Gmail address
- `EMAIL_PASS`: Your Gmail app password (not regular password)

### 4. Run the Application

Start the backend server:
```bash
cd backend
node server.js
```

The server will run on http://localhost:5000

Open `index.html` in your browser to use the application.

## Features

- User registration and login (stored in MongoDB)
- Thyroid hormone analysis (TSH, T3, T4)
- Email notifications with analysis results
- All analysis data stored in MongoDB
- Persistent data across sessions

## API Endpoints

- `POST /register` - User registration
- `POST /login` - User login
- `POST /analyze` - Thyroid analysis (requires authentication)
- `GET /analysis/:email` - Get user's analysis history

## Data Storage

**Users Collection:**
- Email, username, hashed password, registration date

**Analyses Collection:**
- Email, TSH/T3/T4 values, analysis result, advice, precautions, treatment, symptoms, food tips, health tips, timestamp