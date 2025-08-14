const bcrypt = require('bcryptjs');
const fs = require('fs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const nodemailer = require('nodemailer')
const dotenv = require('dotenv')
const jwt = require("jsonwebtoken")
const redis = require('redis')
const NodeCache = require("node-cache");
dotenv.config()

const cache = new NodeCache({ stdTTL: 600, checkperiod: 60 }); // TTL 10 minutes
let newUser = {};

// OTP sending
async function otp(email) {
    let otp = Math.floor(100000 + Math.random() * 900000);
    emailer(email, `Your OTP : <h1>${otp}</h1>`, "OTP System");

    otp = await bcrypt.hash(otp.toString(), 10);
    const otpId = `${Date.now()}-${Math.floor(Math.random() * 1000000)}`;

    cache.set(`otp:${otpId}`, { email, otp }, 600); // TTL in seconds
    return otpId;
}

// REGISTER USER
exports.register = async (req, res) => {
    let { fullName, email, password, confirmPassword } = req.body;
    if (password.length < 8) {
        return res.status(400).json({ message: "Password length must be >= 8" });
    }
    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords don't match" });
    }
    email = email.toLowerCase();
    if (!email.includes("@")) {
        return res.status(400).json({ message: "Invalid email" });
    }
    const existing = await User.findOne({ email });
    if (existing) {
        return res.status(400).json({ message: "Email already in use" });
    }

    const otpId = await otp(email);
    const hashedPassword = await bcrypt.hash(password, 10);
    newUser[email] = new User({ fullName, email, password: hashedPassword });

    res.status(200).json({ message: "Credentials verification completed, Provide OTP", otpId });
};

// DASHBOARD (OTP verification)
exports.dashboard = async (req, res) => {
    try {
        const { otpId, otp: enteredOtp } = req.body;
        const data = cache.get(`otp:${otpId}`);

        if (!data) {
            cache.del(`otp:${otpId}`);
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const { email, otp } = data;
        if (!(await bcrypt.compare(enteredOtp.toString(), otp))) {
            cache.del(`otp:${otpId}`);
            return res.status(400).json({ message: "Invalid OTP" });
        }

        if (newUser[email]) {
            await newUser[email].save();
            delete newUser[email];
        }

        cache.del(`otp:${otpId}`);

        const user = await User.findOne({ email });
        const token = generateToken(user._id);

        if (user.role === "admin") {
            const allUsers = await User.find().select("-password");
            return res.status(200).json({
                message: "Admin login successful",
                token,
                users: allUsers
            });
        }

        const userObj = user.toObject();
        delete userObj.password;
        if (user.profilePicture?.data) {
            userObj.profilePicture = `data:${user.profilePicture.contentType};base64,${user.profilePicture.data.toString("base64")}`;
        } else {
            userObj.profilePicture = null;
        }

        res.json({ token, user: userObj });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    let { email, password } = req.body;
    email = email.toLowerCase();

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Invalid email" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(404).json({ message: "Invalid password" });

    const otpId = await otp(email);
    res.status(200).json({ message: "Email verification completed, enter OTP", otpId });
};


// GET PROFILE
exports.getProfile = async (req, res) => {
    res.json(req.user);
};

// UPDATE PROFILE
exports.updateProfile = async (req, res) => {
    try {
        let { fullName, phone, address, email, dateOfBirth, gender, bio, hobbies, education } = req.body;

        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (phone && phone.length < 10) {
            return res.status(404).json({ message: "Invalid phone number" })
        }
        if (!email.includes('@')) {
            return res.status(404).json({ message: "Invalid email" })
        }
        email = email.toLowerCase()
        user.fullName = fullName || user.fullName;
        user.phone = phone || user.phone;
        user.address = address || user.address;
        user.dateOfBirth = dateOfBirth || user.dateOfBirth;
        user.gender = gender || user.gender;
        user.bio = bio || user.bio;
        user.hobbies = hobbies || user.hobbies;
        user.education = education || user.education;
        user.email = email || user.email;

        if (req.file) {
            user.profilePicture.data = req.file.buffer;
            user.profilePicture.contentType = req.file.mimetype;
        }

        await user.save();
        res.json({ message: 'Profile updated', user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: `Server error : ${err.message}` });
    }
};

// ADD TASK
exports.addTask = async (req, res) => {
    const { title, status, dueDate } = req.body;
    if (!title || !dueDate) {
        return res.json({ message: 'please provide title and due date' });
    }
    const user = await User.findById(req.user._id);

    user.tasks.push({ title, status, dueDate });
    await user.save();
    res.json({ message: 'Task added', tasks: user.tasks });
};

// ADMIN: CREATE USER
exports.adminCreateUser = async (req, res) => {
    let { fullName, email, role, phone, address, dateOfBirth, gender, bio } = req.body;
    if (phone && phone.length < 10) {
        res.status(404).json({ message: "Invalid phone number" })
    }
    let chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()"
    let password = ''
    for (let i = 0; i < 10; i++) {
        password += chars[Math.floor(Math.random() * chars.length)]
    }
    let sendingPassword = password
    if (!fullName || !email) {
        return res.status(400).json({ message: "Full name and email are required." });
    }
    email = email.toLowerCase()
    if (await User.findOne({ email })) {
        return res.status(409).send({ message: "Email already exist" })
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ fullName, email, password: hashed, role, phone, address, dateOfBirth, gender, bio });

    await user.save();

    emailer(email, sendingPassword, "Login password into User Task Manager")
    if (req.file) {
        user.profilePicture.data = req.file.buffer;
        user.profilePicture.contentType = req.file.mimetype;
    }

    res.status(201).json({ message: 'User created by admin', user });
};

// ADMIN: DELETE USER
exports.adminDeleteUser = async (req, res) => {
    try {
        let { password } = req.body
        let id = req.params.id
        if (!id || !password) {
            return res.status(400).json({ message: `Please provide user id in URL and admin password in body to delete` })
        }
        if (process.env.adminPassword === password) {
            let user = await User.findById(id)
            if (!user) {
                res.status(404).json({ message: "No user found" })
            }
            await User.findByIdAndDelete(id);
            emailer(user.email, "Your account is deleted by admin", "Account deleted")
            res.json({ message: 'User deleted' });
        }
        else {
            return res.status(400).json({ message: "Wrong admin password" })
        }
    }
    catch (err) {
        res.status(500).json({ message: `Something went  wrong : ${err.message}` })
    }
};

// ADMIN: LIST USERS
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        const usersWithProfilePictures = users.map(user => {
            const userObj = user.toObject();
            if (user.profilePicture && user.profilePicture.data) {
                userObj.profilePicture = `data:${user.profilePicture.contentType};base64,${user.profilePicture.data.toString('base64')}`;
            } else {
                userObj.profilePicture = null;
            }
            return userObj;
        });

        res.json(usersWithProfilePictures);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to get users' });
    }
};

//EMAILER
async function emailer(email, password, subj) {
    try {
        let transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 465,
            secure: true,
            auth: {
                user: `${process.env.GMAIL}`,
                pass: `${process.env.APP_PASSWORD}`
            }
        })
        const mailInfo = {
            from: `User Task Manager <${process.env.GMAIL}>`,
            to: `${email}`,
            subject: `${subj}`,
            text: `${password}`,
            html: password
        }
        transporter.sendMail(mailInfo, (err, info) => {
            if (err) {
                throw new Error(`${err.message}`)
            }
            console.log('Email send successfully')
        })
    }
    catch (err) {
        throw new Error(`${err.message}`)
    }
}
