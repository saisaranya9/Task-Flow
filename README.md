# Task Management System

A robust, full-stack Task Management System built with React, Flask, and SQLite. This application allows users to securely manage their daily tasks with rich features like priority levels, due dates, pagination, advanced searching/filtering, and user profiles.

## ✨ Features
- **Interactive API Docs**: Explore and test endpoints locally using Swagger UI.
- **Kanban Board**: Drag and drop tasks visually across customizable workflow columns.
- **Visual Analytics**: Interactive pie charts to track task completion status.
- **User Authentication**: Secure JWT-based registration and login system with password hashing.
- **Task Management**: Create, read, update, and delete (CRUD) your personal tasks.
- **Advanced Metadata**: Assign Tags, Priorities (Low, Medium, High), and Due Dates to tasks.
- **Dynamic Dashboard**: Search by keywords, filter by status, and sort items in real-time.
- **Pagination**: Server-side pagination for efficient data loading in List View.
- **User Profile**: Update your profile details, including job title, department, and timezone.
- **Responsive UI**: A modern, custom-styled interface that works beautifully across desktop and mobile devices. Dark/Light mode toggle included!

## 🛠️ Tech Stack
- **Frontend**: React.js (via Vite), React Router, Axios, `@dnd-kit` (drag & drop), `recharts` (charts), Vanilla CSS with Variables.
- **Backend**: Python, Flask (Blueprint Architecture), Flask-SQLAlchemy, Flask-JWT-Extended, Flask-Swagger-UI.
- **Database**: SQLite (local, lightweight database)

---

## 🚀 Getting Started

Follow these instructions to run the project locally on your machine.

### Prerequisites
- Node.js (v18+ recommended)
- Python (v3.9+ recommended)

### 1. Backend Setup (Flask API)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv .venv
   
   # Windows:
   .venv\Scripts\activate
   # Mac/Linux:
   source .venv/bin/activate
   ```
3. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the Flask development server:
   ```bash
   python app.py
   ```
   *The backend will run on `http://localhost:5000`*

### Database Seeding
To quickly generate test data (tasks, tags, and kanban cards) for a specific user, you can run the included `seed.py` script. Pass the username as an argument:
```bash
# Example: Seed data for the user 'username'
python seed.py username
```

### 2. Frontend Setup (React/Vite App)
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the Node modules:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`*

---

## 📖 API Documentation

The backend exposes a RESTful JSON API. All protected routes require a valid JWT token passed in the `Authorization` header as `Bearer <token>`.

### Interactive Swagger UI
You can now explore, test, and view the full documentation for all endpoints directly from your browser! Once the backend is running, visit:
👉 **[http://localhost:5000/api/docs](http://localhost:5000/api/docs)**

### API Overview
- **Authentication (`/` or `/auth`)**: `/login` and `/register`.
- **User Profile (`/user`)**: `/user/profile` (GET, PUT).
- **Tasks (`/tasks`)**: CRUD endpoints for managing tasks, supporting complex query parameters for pagination, sorting, and filtering.
- **Tags (`/tags`)**: Fetch tags.
