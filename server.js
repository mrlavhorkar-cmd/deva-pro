const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../main-website')));
app.use('/admin-panel', express.static(path.join(__dirname, '../admin-panel')));
app.use('/client-panel', express.static(path.join(__dirname, '../client-panel')));
app.use('/developer-panel', express.static(path.join(__dirname, '../developer-panel')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://victorybadgujar_db_user:your_password@cluster0.tgoodma.mongodb.net/dsp?retryWrites=true&w=majority';

console.log('🔗 Connecting to MongoDB...');

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log('✅ MongoDB Connected Successfully');
})
.catch(err => {
    console.log('❌ MongoDB Connection Error:', err.message);
    console.log('💡 Please check your MongoDB connection string in .env file');
});

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    userType: { 
        type: String, 
        enum: ['client', 'developer', 'admin'],
        required: true 
    },
    profile: {
        skills: [String],
        bio: String,
        experience: String,
        hourlyRate: Number,
        company: String,
        website: String,
        location: String,
        phone: String
    },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update the updatedAt field before saving
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const User = mongoose.model('User', userSchema);

// Project Schema
const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    client: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    developer: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    },
    status: { 
        type: String, 
        enum: ['pending', 'assigned', 'in-progress', 'completed', 'cancelled'],
        default: 'pending'
    },
    budget: { type: Number, required: true },
    deadline: Date,
    technologies: [String],
    category: String,
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    requireProposal: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

projectSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const Project = mongoose.model('Project', projectSchema);

// Invoice Schema
const invoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    developer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: { 
        type: String, 
        enum: ['pending', 'paid', 'overdue', 'cancelled'],
        default: 'pending'
    },
    items: [{
        description: String,
        quantity: Number,
        price: Number,
        total: Number
    }],
    createdAt: { type: Date, default: Date.now }
});

const Invoice = mongoose.model('Invoice', invoiceSchema);

// Auth Middleware
const authMiddleware = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ message: 'No token provided' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        if (!user.isActive) {
            return res.status(401).json({ message: 'Account deactivated' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Admin Middleware
const adminMiddleware = (req, res, next) => {
    if (req.user.userType !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

// Routes

// Serve main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../main-website/index.html'));
});

app.get('/admin-panel', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin-panel/index.html'));
});

app.get('/client-panel', (req, res) => {
    res.sendFile(path.join(__dirname, '../client-panel/index.html'));
});

app.get('/developer-panel', (req, res) => {
    res.sendFile(path.join(__dirname, '../developer-panel/index.html'));
});

// Test route
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '✅ Backend is working!', 
        timestamp: new Date(),
        version: '1.0.0'
    });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
        timestamp: new Date()
    });
});

// Auth Routes

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, userType } = req.body;

        console.log('👤 Registration attempt:', { email, userType });

        // Validation
        if (!name || !email || !password || !userType) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (!['client', 'developer', 'admin'].includes(userType)) {
            return res.status(400).json({ message: 'Invalid user type' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = new User({
            name,
            email,
            password: hashedPassword,
            userType
        });

        await user.save();

        // Create token
        const token = jwt.sign(
            { userId: user._id, userType: user.userType },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: 'User created successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                userType: user.userType
            }
        });

    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password, userType } = req.body;

        console.log('🔐 Login attempt:', { email, userType });

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check user type if specified
        if (userType && user.userType !== userType) {
            return res.status(400).json({ message: `Invalid user type. You are registered as ${user.userType}` });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(400).json({ message: 'Account has been deactivated' });
        }

        // Create token
        const token = jwt.sign(
            { userId: user._id, userType: user.userType },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '7d' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                userType: user.userType,
                profile: user.profile
            }
        });

    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// Get current user profile
app.get('/api/auth/me', authMiddleware, async (req, res) => {
    try {
        res.json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                userType: req.user.userType,
                profile: req.user.profile
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user profile
app.put('/api/auth/profile', authMiddleware, async (req, res) => {
    try {
        const { name, profile } = req.body;
        
        const updateData = {};
        if (name) updateData.name = name;
        if (profile) updateData.profile = { ...req.user.profile, ...profile };

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updateData,
            { new: true }
        ).select('-password');

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                userType: user.userType,
                profile: user.profile
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Project Routes

// Get all projects (with filters based on user type)
app.get('/api/projects', authMiddleware, async (req, res) => {
    try {
        let query = {};
        let populateFields = 'client developer';

        if (req.user.userType === 'client') {
            query.client = req.user._id;
        } else if (req.user.userType === 'developer') {
            query.developer = req.user._id;
            populateFields = 'client';
        }

        // Status filter
        if (req.query.status) {
            query.status = req.query.status;
        }

        // Category filter
        if (req.query.category) {
            query.category = req.query.category;
        }

        const projects = await Project.find(query)
            .populate(populateFields, 'name email profile')
            .sort({ createdAt: -1 });

        res.json(projects);
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get all available projects (for developers)
app.get('/api/projects/available', authMiddleware, async (req, res) => {
    try {
        if (req.user.userType !== 'developer') {
            return res.status(403).json({ message: 'Only developers can view available projects' });
        }

        const projects = await Project.find({ 
            status: 'pending',
            developer: { $exists: false }
        })
        .populate('client', 'name email profile')
        .sort({ createdAt: -1 });

        res.json(projects);
    } catch (error) {
        console.error('Get available projects error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single project
app.get('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('client', 'name email profile')
            .populate('developer', 'name email profile');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Authorization check
        if (req.user.userType === 'client' && !project.client._id.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (req.user.userType === 'developer' && project.developer && !project.developer._id.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(project);
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create new project
app.post('/api/projects', authMiddleware, async (req, res) => {
    try {
        if (req.user.userType !== 'client') {
            return res.status(403).json({ message: 'Only clients can create projects' });
        }

        const { title, description, budget, deadline, technologies, category, priority, requireProposal } = req.body;

        // Validation
        if (!title || !description || !budget) {
            return res.status(400).json({ message: 'Title, description, and budget are required' });
        }

        const project = new Project({
            title,
            description,
            budget,
            deadline,
            technologies: technologies || [],
            category,
            priority: priority || 'medium',
            requireProposal: requireProposal || false,
            client: req.user._id
        });

        await project.save();
        await project.populate('client', 'name email profile');

        res.status(201).json({
            message: 'Project created successfully',
            project
        });
    } catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update project
app.put('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Authorization checks
        if (req.user.userType === 'client' && !project.client.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized to update this project' });
        }

        if (req.user.userType === 'developer' && (!project.developer || !project.developer.equals(req.user._id))) {
            return res.status(403).json({ message: 'Not authorized to update this project' });
        }

        // Clients can update project details, developers can only update status
        const updateData = {};
        if (req.user.userType === 'client') {
            const { title, description, budget, deadline, technologies, category, priority } = req.body;
            if (title) updateData.title = title;
            if (description) updateData.description = description;
            if (budget) updateData.budget = budget;
            if (deadline) updateData.deadline = deadline;
            if (technologies) updateData.technologies = technologies;
            if (category) updateData.category = category;
            if (priority) updateData.priority = priority;
        }

        // Both clients and developers can update status
        if (req.body.status) {
            updateData.status = req.body.status;
        }

        // Developers can assign themselves to pending projects
        if (req.user.userType === 'developer' && req.body.assignSelf && project.status === 'pending') {
            updateData.developer = req.user._id;
            updateData.status = 'assigned';
        }

        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        )
        .populate('client', 'name email profile')
        .populate('developer', 'name email profile');

        res.json({
            message: 'Project updated successfully',
            project: updatedProject
        });
    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete project
app.delete('/api/projects/:id', authMiddleware, async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Only client who created the project can delete it
        if (req.user.userType !== 'client' || !project.client.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized to delete this project' });
        }

        await Project.findByIdAndDelete(req.params.id);

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// User Routes

// Get all users (admin only)
app.get('/api/users', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const users = await User.find({}, '-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get user by ID
app.get('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update user (admin or own profile)
app.put('/api/users/:id', authMiddleware, async (req, res) => {
    try {
        const { name, profile, isActive } = req.body;
        
        // Check authorization
        if (req.user.userType !== 'admin' && !req.user._id.equals(req.params.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (profile) updateData.profile = profile;
        if (isActive !== undefined && req.user.userType === 'admin') {
            updateData.isActive = isActive;
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        ).select('-password');

        res.json({
            message: 'User updated successfully',
            user
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete user (admin only)
app.delete('/api/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Developer Routes

// Get all developers
app.get('/api/developers', authMiddleware, async (req, res) => {
    try {
        const developers = await User.find(
            { userType: 'developer', isActive: true }, 
            'name email profile'
        ).sort({ createdAt: -1 });

        res.json(developers);
    } catch (error) {
        console.error('Get developers error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get developer by ID
app.get('/api/developers/:id', authMiddleware, async (req, res) => {
    try {
        const developer = await User.findOne(
            { _id: req.params.id, userType: 'developer', isActive: true },
            'name email profile createdAt'
        );

        if (!developer) {
            return res.status(404).json({ message: 'Developer not found' });
        }

        // Get developer's completed projects count
        const completedProjects = await Project.countDocuments({
            developer: req.params.id,
            status: 'completed'
        });

        res.json({
            ...developer.toObject(),
            stats: {
                completedProjects
            }
        });
    } catch (error) {
        console.error('Get developer error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Invoice Routes

// Get invoices
app.get('/api/invoices', authMiddleware, async (req, res) => {
    try {
        let query = {};

        if (req.user.userType === 'client') {
            query.client = req.user._id;
        } else if (req.user.userType === 'developer') {
            query.developer = req.user._id;
        }

        // Status filter
        if (req.query.status) {
            query.status = req.query.status;
        }

        const invoices = await Invoice.find(query)
            .populate('project', 'title')
            .populate('client', 'name email')
            .populate('developer', 'name email')
            .sort({ createdAt: -1 });

        res.json(invoices);
    } catch (error) {
        console.error('Get invoices error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create invoice (admin or developer)
app.post('/api/invoices', authMiddleware, async (req, res) => {
    try {
        if (req.user.userType !== 'admin' && req.user.userType !== 'developer') {
            return res.status(403).json({ message: 'Not authorized to create invoices' });
        }

        const { projectId, amount, dueDate, items } = req.body;

        // Validation
        if (!projectId || !amount || !dueDate) {
            return res.status(400).json({ message: 'Project, amount, and due date are required' });
        }

        // Get project
        const project = await Project.findById(projectId).populate('client developer');
        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Generate invoice number
        const invoiceCount = await Invoice.countDocuments();
        const invoiceNumber = `INV-${(invoiceCount + 1).toString().padStart(4, '0')}`;

        const invoice = new Invoice({
            invoiceNumber,
            project: projectId,
            client: project.client._id,
            developer: project.developer? project.developer._id : req.user._id,
            amount,
            dueDate,
            items: items || [],
            status: 'pending'
        });

        await invoice.save();
        await invoice.populate('project client developer');

        res.status(201).json({
            message: 'Invoice created successfully',
            invoice
        });
    } catch (error) {
        console.error('Create invoice error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update invoice status
app.put('/api/invoices/:id/status', authMiddleware, async (req, res) => {
    try {
        const { status } = req.body;
        const invoice = await Invoice.findById(req.params.id);

        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Authorization
        if (req.user.userType === 'client' && !invoice.client.equals(req.user._id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!['pending', 'paid', 'cancelled'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        invoice.status = status;
        await invoice.save();

        res.json({
            message: 'Invoice status updated successfully',
            invoice
        });
    } catch (error) {
        console.error('Update invoice status error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin Routes

// Get dashboard stats
app.get('/api/admin/stats', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const [
            totalUsers,
            totalClients,
            totalDevelopers,
            totalProjects,
            pendingProjects,
            activeProjects,
            completedProjects,
            totalInvoices,
            pendingInvoices,
            paidInvoices
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ userType: 'client' }),
            User.countDocuments({ userType: 'developer' }),
            Project.countDocuments(),
            Project.countDocuments({ status: 'pending' }),
            Project.countDocuments({ status: 'in-progress' }),
            Project.countDocuments({ status: 'completed' }),
            Invoice.countDocuments(),
            Invoice.countDocuments({ status: 'pending' }),
            Invoice.countDocuments({ status: 'paid' })
        ]);

        // Recent activities (last 10 projects)
        const recentProjects = await Project.find()
            .populate('client', 'name')
            .populate('developer', 'name')
            .sort({ createdAt: -1 })
            .limit(10);

        res.json({
            users: { total: totalUsers, clients: totalClients, developers: totalDevelopers },
            projects: { total: totalProjects, pending: pendingProjects, active: activeProjects, completed: completedProjects },
            invoices: { total: totalInvoices, pending: pendingInvoices, paid: paidInvoices },
            recentActivities: recentProjects
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Assign developer to project (admin only)
app.put('/api/projects/:id/assign', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { developerId } = req.body;

        if (!developerId) {
            return res.status(400).json({ message: 'Developer ID is required' });
        }

        // Check if developer exists and is actually a developer
        const developer = await User.findOne({ _id: developerId, userType: 'developer' });
        if (!developer) {
            return res.status(404).json({ message: 'Developer not found' });
        }

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { 
                developer: developerId, 
                status: 'assigned' 
            },
            { new: true }
        )
        .populate('client', 'name email profile')
        .populate('developer', 'name email profile');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        res.json({
            message: 'Developer assigned successfully',
            project
        });
    } catch (error) {
        console.error('Assign developer error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Demo Data Setup
app.post('/api/demo/setup', async (req, res) => {
    try {
        console.log('🔄 Setting up demo data...');

        // Create demo users if they don't exist
        const demoUsers = [
            { 
                name: 'Admin User', 
                email: 'admin@demo.com', 
                password: 'admin123', 
                userType: 'admin',
                profile: {
                    bio: 'Platform Administrator',
                    location: 'New York, USA'
                }
            },
            { 
                name: 'Client Company', 
                email: 'client@demo.com', 
                password: 'client123', 
                userType: 'client',
                profile: {
                    company: 'Demo Client Inc.',
                    website: 'https://democlient.com',
                    location: 'San Francisco, USA',
                    bio: 'Looking for talented developers for various projects'
                }
            },
            { 
                name: 'John Developer', 
                email: 'developer@demo.com', 
                password: 'dev123', 
                userType: 'developer',
                profile: {
                    skills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
                    experience: 'Senior Full Stack Developer',
                    hourlyRate: 75,
                    bio: 'Passionate full-stack developer with 5+ years of experience building web applications.',
                    location: 'Austin, USA'
                }
            },
            { 
                name: 'Sarah Designer', 
                email: 'sarah@demo.com', 
                password: 'dev123', 
                userType: 'developer',
                profile: {
                    skills: ['UI/UX Design', 'Figma', 'Adobe XD', 'React'],
                    experience: 'UI/UX Designer',
                    hourlyRate: 60,
                    bio: 'Creative UI/UX designer specializing in user-centered design approaches.',
                    location: 'Chicago, USA'
                }
            }
        ];

        const createdUsers = {};

        for (const userData of demoUsers) {
            let user = await User.findOne({ email: userData.email });
            
            if (!user) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(userData.password, salt);
                
                user = new User({
                    ...userData,
                    password: hashedPassword
                });
                await user.save();
                console.log(`✅ Created ${userData.userType}: ${userData.email}`);
            } else {
                console.log(`⚠️ ${userData.userType} already exists: ${userData.email}`);
            }

            createdUsers[userData.userType] = user;
        }

        // Create demo projects if they don't exist
        const demoProjects = [
            {
                title: 'E-commerce Website Development',
                description: 'Build a complete e-commerce platform with product catalog, shopping cart, and payment integration. The platform should support multiple vendors and have an admin dashboard for management.',
                budget: 5000,
                technologies: ['React', 'Node.js', 'MongoDB', 'Stripe'],
                category: 'ecommerce',
                priority: 'high'
            },
            {
                title: 'Mobile App for Fitness Tracking',
                description: 'Develop a cross-platform mobile application for fitness tracking. Features should include workout plans, progress tracking, social sharing, and integration with wearable devices.',
                budget: 8000,
                technologies: ['React Native', 'Firebase', 'Redux'],
                category: 'mobile-app',
                priority: 'medium'
            },
            {
                title: 'Company Website Redesign',
                description: 'Redesign our corporate website with modern UI/UX principles. The website should be responsive, fast, and optimized for SEO. Include a blog section and contact forms.',
                budget: 3000,
                technologies: ['HTML/CSS', 'JavaScript', 'WordPress'],
                category: 'web-development',
                priority: 'medium'
            }
        ];

        const client = createdUsers.client;
        const developer = createdUsers.developer;

        for (const projectData of demoProjects) {
            const existingProject = await Project.findOne({ title: projectData.title });
            
            if (!existingProject && client) {
                const project = new Project({
                    ...projectData,
                    client: client._id,
                    developer: developer._id,
                    status: 'in-progress'
                });
                await project.save();
                console.log(`✅ Created project: ${projectData.title}`);
            }
        }

        // Create demo invoices
        const projects = await Project.find().limit(2);
        
        for (const project of projects) {
            const existingInvoice = await Invoice.findOne({ project: project._id });
            
            if (!existingInvoice && project.developer) {
                const invoice = new Invoice({
                    invoiceNumber: `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                    project: project._id,
                    client: project.client,
                    developer: project.developer,
                    amount: project.budget,
                    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
                    status: 'pending',
                    items: [
                        {
                            description: `Development for ${project.title}`,
                            quantity: 1,
                            price: project.budget,
                            total: project.budget
                        }
                    ]
                });
                await invoice.save();
                console.log(`✅ Created invoice for: ${project.title}`);
            }
        }

        res.json({ 
            message: 'Demo data created successfully!',
            accounts: {
                admin: { email: 'admin@demo.com', password: 'admin123' },
                client: { email: 'client@demo.com', password: 'client123' },
                developer: { email: 'developer@demo.com', password: 'dev123' }
            }
        });

    } catch (error) {
        console.error('❌ Demo setup error:', error);
        res.status(500).json({ message: 'Error creating demo data: ' + error.message });
    }
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
});

// Serve static files for all other routes (SPA support)
app.get('*', (req, res) => {
    if (req.path.startsWith('/admin-panel')) {
        res.sendFile(path.join(__dirname, '../admin-panel/index.html'));
    } else if (req.path.startsWith('/client-panel')) {
        res.sendFile(path.join(__dirname, '../client-panel/index.html'));
    } else if (req.path.startsWith('/developer-panel')) {
        res.sendFile(path.join(__dirname, '../developer-panel/index.html'));
    } else {
        res.sendFile(path.join(__dirname, '../main-website/index.html'));
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('🚨 Unhandled error:', error);
    res.status(500).json({ 
        message: 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { error: error.message })
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('\n🎉 Server started successfully!');
    console.log('=' .repeat(50));
    console.log(`📍 Main Website: http://localhost:${PORT}`);
    console.log(`👑 Admin Panel: http://localhost:${PORT}/admin-panel`);
    console.log(`💼 Client Panel: http://localhost:${PORT}/client-panel`);
    console.log(`💻 Developer Panel: http://localhost:${PORT}/developer-panel`);
    console.log('=' .repeat(50));
    console.log(`✅ Test API: http://localhost:${PORT}/api/test`);
    console.log(`❤️ Health Check: http://localhost:${PORT}/api/health`);
    console.log('=' .repeat(50));
    console.log('💡 To setup demo data, run:');
    console.log('   fetch("http://localhost:3000/api/demo/setup", { method: "POST" })');
    console.log('   .then(res => res.json())');
    console.log('   .then(console.log)');
    console.log('=' .repeat(50));
});