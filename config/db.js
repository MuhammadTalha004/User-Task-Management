const mongoose = require('mongoose');
const {createAdmin} = require('../createAdmin');
exports.connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected');
        await createAdmin();
    } catch (err) {
        console.error('MongoDB error:', err.message);
        process.exit(1);
    }
};