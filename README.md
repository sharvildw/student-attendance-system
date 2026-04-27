# Student Attendance Management System

A web-based system to manage student records and track daily attendance efficiently using a database.

---

## 📁 Project Structure

```
student-attendance-system/
├── backend/
│   ├── models/
│   │   ├── Student.js       # Student Mongoose model
│   │   └── Attendance.js    # Attendance Mongoose model
│   ├── routes/
│   │   ├── studentRoutes.js # Student API routes
│   │   └── attendanceRoutes.js # Attendance API routes
│   ├── server.js            # Express server entry point
│   └── package.json         # Backend dependencies
├── frontend/
│   ├── css/
│   │   └── style.css        # CSS styling
│   ├── js/
│   │   └── app.js           # Frontend JavaScript
│   ├── index.html           # Dashboard page
│   ├── add-student.html     # Add Student page
│   ├── mark-attendance.html # Mark Attendance page
│   └── attendance-report.html # Attendance Reports page
└── README.md                # This file
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |

---

## 🔧 Prerequisites

1. **Node.js** - Download and install from [nodejs.org](https://nodejs.org/)
2. **MongoDB** - Install MongoDB Community Server or use MongoDB Atlas

---

## 📦 Installation & Setup

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Start MongoDB

Make sure MongoDB is running on `localhost:27017`

**Windows (if installed locally):**
```bash
mongod
```

**Or use MongoDB Atlas cloud database:**
- Update `MONGO_URI` in `server.js` to your Atlas connection string

### 3. Start the Backend Server

```bash
node server.js
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

### 4. Open the Frontend

Open `frontend/index.html` in your browser, or serve it using a local server:

```bash
# Using Python (from frontend folder)
python -m http.server 8000
```

Then visit: `http://localhost:8000`

---

## 📋 API Endpoints

### Students API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/students` | Add a new student |
| GET | `/api/students` | Get all students |
| GET | `/api/students/:id` | Get student by ID |
| GET | `/api/students/search/:rollNumber` | Search by roll number |
| DELETE | `/api/students/:id` | Delete a student |

### Attendance API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/attendance` | Get all attendance records |
| GET | `/api/attendance?date=YYYY-MM-DD` | Filter by date |
| GET | `/api/attendance/report` | Get attendance summary with percentage |

---

## 🎯 Features

### 1. Add Student
- Input: Name, Roll Number, Class/Division
- Validation: Unique roll number required

### 2. Mark Attendance
- Select date
- Mark each student as Present or Absent
- Auto-saves to database

### 3. View Reports
- View all attendance records
- Filter by date
- See attendance percentage per student

### 4. Dashboard
- Total students count
- Today's attendance stats
- Quick search by roll number

---

## 🧪 Testing

### Manual Testing Steps:

1. **Add Student**
   - Go to "Add Student" page
   - Fill in name, roll number, class
   - Click "Add Student"
   - Verify student appears in the list

2. **Mark Attendance**
   - Go to "Mark Attendance" page
   - Select a date
   - Click "Present" or "Absent" for each student
   - Verify status updates

3. **View Reports**
   - Go to "Reports" page
   - Check attendance records table
   - Verify percentage calculations
   - Try date filter

4. **Search Student**
   - Go to Dashboard
   - Enter roll number in search box
   - Verify student info displays

---

## 📝 Database Schema

### Students Collection
```javascript
{
  _id: ObjectId,
  name: String,
  rollNumber: String (unique),
  class: String,
  createdAt: Date
}
```

### Attendance Collection
```javascript
{
  _id: ObjectId,
  studentId: ObjectId (ref: Student),
  status: String (enum: 'Present', 'Absent'),
  date: Date
}
```

---

## 🚀 Running the Project

```bash
# Terminal 1 - Start MongoDB
mongod

# Terminal 2 - Start Backend
cd backend
node server.js

# Terminal 3 - Start Frontend Server (optional)
cd frontend
python -m http.server 8000
```

Then open: `http://localhost:8000` (or just open `index.html` directly)

---

## 📄 License

This project is for educational purposes.