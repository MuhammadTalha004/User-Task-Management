const bcrypt = require('bcryptjs');
const User = require('./models/User'); // adjust path if needed


exports.createAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            console.log('✅ Admin already exists.');
            return;
        }

        const hashedPassword = await bcrypt.hash('admin123', 10); // change to secure password

        const admin = new User({
            name: 'Admin',
            email: 'admin@example.com', // change to your real admin email
            password: hashedPassword,
            role: 'admin'
        });

        await admin.save();
        console.log('✅ Admin account created successfully.');
    } catch (error) {
        console.error('❌ Error creating admin:', error);
    }
};


