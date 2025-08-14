const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
    let token = req.headers.authorization?.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'No token provided' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("decode token is ",decoded);
        
        const user = await User.findById(decoded.id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        const userObj = user.toObject();
        delete userObj.password;

        if (user.profilePicture && user.profilePicture.data) {
            userObj.profilePicture = `data:${user.profilePicture.contentType};base64,${user.profilePicture.data.toString('base64')}`;
        } else {
            userObj.profilePicture = null;
        }

        req.user = userObj;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

exports.adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admins only' });
    next();
};
