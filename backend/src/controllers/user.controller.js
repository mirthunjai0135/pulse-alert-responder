import { User } from '../models/index.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select('-password -refreshToken');

        res.json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
    try {
        const { firstName, lastName, phone, avatar } = req.body;

        const updateData = {};
        if (firstName) updateData.firstName = firstName;
        if (lastName) updateData.lastName = lastName;
        if (phone) updateData.phone = phone;
        if (avatar) updateData.avatar = avatar;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password -refreshToken');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Update notification settings
// @route   PUT /api/users/notifications
// @access  Private
export const updateNotificationSettings = async (req, res, next) => {
    try {
        const { email, push, sms } = req.body;

        const updateData = {};
        if (typeof email === 'boolean') updateData['notifications.email'] = email;
        if (typeof push === 'boolean') updateData['notifications.push'] = push;
        if (typeof sms === 'boolean') updateData['notifications.sms'] = sms;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true }
        ).select('notifications');

        res.json({
            success: true,
            message: 'Notification settings updated',
            data: user.notifications
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Deactivate account
// @route   DELETE /api/users/account
// @access  Private
export const deactivateAccount = async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { isActive: false });

        res.json({
            success: true,
            message: 'Account deactivated successfully'
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
    try {
        const { role, page = 1, limit = 20 } = req.query;

        const query = {};
        if (role) query.role = role;

        const users = await User.find(query)
            .select('-password -refreshToken')
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        const total = await User.countDocuments(query);

        res.json({
            success: true,
            data: users,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        next(error);
    }
};
