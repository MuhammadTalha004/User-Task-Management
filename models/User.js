const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    title: String,
    status: { type: String, enum: ['Pending', 'Done'], default: 'Pending' },
    dueDate: Date,
});

const educationSchema = new mongoose.Schema({
    degree: String,
    institute: String,
    year: String,
});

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

module.exports = mongoose.model('User', userSchema);
