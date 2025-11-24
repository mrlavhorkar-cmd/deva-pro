const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Project = require('../models/Project');

// Admin middleware
const adminAuth = (req, res, next) => {
    if (req.user.userType !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

// Get admin dashboard stats
router.get('/stats', auth, adminAuth, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalClients = await User.countDocuments({ userType: 'client' });
        const totalDevelopers = await User.countDocuments({ userType: 'developer' });
        const totalProjects = await Project.countDocuments();
        const pendingProjects = await Project.countDocuments({ status: 'pending' });
        const activeProjects = await Project.countDocuments({ status: 'in-progress' });
        
        // Calculate revenue (you might want to track this separately)
        const completedProjects = await Project.find({ status: 'completed' });
        const totalRevenue = completedProjects.reduce((sum, project) => sum + (project.budget || 0), 0);

        res.json({
            totalUsers,
            totalClients,
            totalDevelopers,
            totalProjects,
            pendingProjects,
            activeProjects,
            totalRevenue,
            activeSessions: Math.floor(Math.random() * 50) + 10, // Mock data
            serverLoad: Math.floor(Math.random() * 30) + 10, // Mock data
            dbSize: Math.floor(Math.random() * 500) + 100 // Mock data
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get revenue data for charts
router.get('/revenue', auth, adminAuth, async (req, res) => {
    try {
        const { period } = req.query;
        
        // Mock data - replace with actual revenue calculation
        const mockData = {
            '7d': {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                values: [1200, 1900, 1500, 2500, 2200, 3000, 2800]
            },
            '30d': {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                values: [8500, 9200, 7800, 11000]
            },
            '90d': {
                labels: ['Month 1', 'Month 2', 'Month 3'],
                values: [25000, 32000, 28000]
            }
        };

        res.json(mockData[period] || mockData['30d']);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user growth data
router.get('/user-growth', auth, adminAuth, async (req, res) => {
    try {
        const { period } = req.query;
        
        // Mock data - replace with actual user growth calculation
        const mockData = {
            '7d': {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                values: [15, 22, 18, 25, 30, 28, 35]
            },
            '30d': {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                values: [45, 60, 75, 80]
            },
            '90d': {
                labels: ['Month 1', 'Month 2', 'Month 3'],
                values: [150, 220, 190]
            }
        };

        res.json(mockData[period] || mockData['30d']);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get admin notifications
router.get('/notifications', auth, adminAuth, async (req, res) => {
    try {
        // Mock notifications - replace with actual notification system
        const notifications = [
            {
                id: 1,
                type: 'info',
                message: 'New user registered: John Doe',
                createdAt: new Date(Date.now() - 300000) // 5 minutes ago
            },
            {
                id: 2,
                type: 'warning',
                message: 'Project "E-commerce Website" is overdue',
                createdAt: new Date(Date.now() - 1800000) // 30 minutes ago
            },
            {
                id: 3,
                type: 'success',
                message: 'Payment received: $2,500',
                createdAt: new Date(Date.now() - 3600000) // 1 hour ago
            }
        ];

        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all users with pagination and filtering
router.get('/users', auth, adminAuth, async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', type = '' } = req.query;
        
        const query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (type) {
            query.userType = type;
        }

        const users = await User.find(query)
            .select('-password')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const total = await User.countDocuments(query);

        res.json({
            users,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user
router.put('/users/:id', auth, adminAuth, async (req, res) => {
    try {
        const { name, email, userType, status } = req.body;
        
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, email, userType, status },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete user
router.delete('/users/:id', auth, adminAuth, async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;