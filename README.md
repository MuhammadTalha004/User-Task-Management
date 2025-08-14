# User Task Management System

A full-stack application for managing user tasks with authentication, authorization, and admin functionalities.

## Features

### User Authentication

- Registration with OTP verification
- Login with OTP verification
- JWT-based authentication
- Password hashing with bcrypt

### User Profile Management

- View and update profile information
- Upload profile pictures
- Manage personal details (bio, hobbies, education)

### Task Management

- Add tasks with titles and due dates
- Track task status (Pending/Done)

### Admin Dashboard

- Create, view, and delete users
- Special admin privileges
- Bulk user management

### Security

- Role-based access control
- Input validation
- Secure password handling

## Technologies Used

### Backend

- Node.js
- Express.js
- MongoDB (with Mongoose)
- JWT for authentication
- Nodemailer for email services
- Multer for file uploads
- node-cache for OTP caching

### Frontend

(To be implemented - currently API-only)

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/user-task-management.git
   cd user-task-management

   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a .env file based on .env.example and fill in your credentials:
   ``` # Database

MONGO_URI=mongodb+srv://username:password@clustername.jgik4go.mongodb.net/?retryWrites=true&w=majority&appName=ClusterName

# Authentication

JWT_SECRET=your_secret_key_here
adminPassword=your_admin_password_here

# Server

PORT=3000

# Email

GMAIL=your_gmail_username_here
APP_PASSWORD=your_gmail_app_password_here

4. Start the server:

   ```bash
   npm start
   or for development:

   bash
   npm run dev
   ```

### API Endpoints
Public Routes
POST /api/users/register - Register a new user

POST /api/users/login - Login user

POST /api/users/dashboard - Verify OTP and complete login/registration

User Routes (Require authentication)
GET /api/users/me/profile - Get user profile

PUT /api/users/me/update - Update user profile

POST /api/users/me/tasks - Add a new task

Admin Routes (Require admin privileges)
GET /api/users/admin - Get all users

POST /api/users/admin/create - Create a new user (admin only)

DELETE /api/users/admin/:id - Delete a user (admin only)

PUT /api/users/admin/update - Update user profile (admin only)

### Database Schema
The application uses MongoDB with the following schema:

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: String,
    address: String,
    dateOfBirth: String,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    bio: String,
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    profilePicture: {
        data: Buffer,
        contentType: String
    },
    hobbies: [String],
    education: [educationSchema],
    tasks: [taskSchema],
});

### Security Features
Password hashing with bcrypt

JWT authentication with expiration

Role-based access control

Input validation

Secure OTP handling with caching

Admin password protection for sensitive operations

### Future Enhancements
Implement frontend interface

Add task categories and priorities

Implement password reset functionality

Add user activity logging

Implement rate limiting for API endpoints

Add more comprehensive error handling

### Contributing
Contributions are welcome! Please open an issue or submit a pull request.