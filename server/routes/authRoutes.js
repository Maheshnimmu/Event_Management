const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Club = require('../models/Club');
const Department = require('../models/Department');
const { auth } = require('../middleware/auth');
const bcrypt = require('bcrypt');

// Universal login endpoint
// changed twice
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        let user;
        switch (role) {
            case 'student':
                user = await Student.findOne({ email });
                break;
            case 'club':
                user = await Club.findOne({ email });
                break;
            case 'department':
                user = await Department.findOne({ email });
                break;
            default:
                return res.status(400).json({ message: 'Invalid role' });
        }

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
            expiresIn: '24h'
        });

        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                ...(role === 'student' && { name: user.name, studentId: user.studentId, department: user.department }),
                ...(role === 'club' && { name: user.name, category: user.category }),
                ...(role === 'department' && { name: user.name, code: user.code, department: user.code })
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Student registration
router.post('/students/register', async (req, res) => {
    try {
        const { email, password, name, studentId, department } = req.body;

        // Check if student already exists
        const existingStudent = await Student.findOne({
            $or: [{ email }, { studentId }]
        });

        if (existingStudent) {
            return res.status(400).json({
                message: 'Student with this email or ID already exists'
            });
        }

        const student = new Student({
            email,
            password,
            name,
            studentId,
            department,
            role: 'student'
        });

        await student.save();

        const token = jwt.sign({ id: student._id }, process.env.JWT_SECRET, {
            expiresIn: '24h'
        });

        res.status(201).json({
            token,
            user: {
                id: student._id,
                email: student.email,
                name: student.name,
                studentId: student.studentId,
                department: student.department,
                role: 'student'
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Club registration
router.post('/clubs/register', async (req, res) => {
    try {
        const { email, password, name, description, category, facultyAdvisor } = req.body;

        // Check if club already exists
        const existingClub = await Club.findOne({ email });

        if (existingClub) {
            return res.status(400).json({
                message: 'Club with this email already exists'
            });
        }

        const club = new Club({
            email,
            password,
            name,
            description,
            category,
            facultyAdvisor,
            role: 'club'
        });

        await club.save();

        const token = jwt.sign({ id: club._id }, process.env.JWT_SECRET, {
            expiresIn: '24h'
        });

        res.status(201).json({
            token,
            user: {
                id: club._id,
                email: club.email,
                name: club.name,
                description: club.description,
                category: club.category,
                facultyAdvisor: club.facultyAdvisor,
                role: 'club'
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Club password reset
router.post('/clubs/reset-password', async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        // Find the club
        const club = await Club.findOne({ email });

        if (!club) {
            return res.status(404).json({ message: 'Club not found' });
        }

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update the password
        club.password = hashedPassword;
        await club.save();

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get current user
router.get('/me', auth, async (req, res) => {
    try {
        const user = req.user;
        res.json({
            id: user._id,
            email: user.email,
            role: user.role,
            ...(user.role === 'student' && {
                name: user.name,
                studentId: user.studentId,
                department: user.department
            }),
            ...(user.role === 'club' && {
                name: user.name,
                category: user.category,
                description: user.description
            }),
            ...(user.role === 'department' && {
                name: user.name,
                code: user.code,
                department: user.code,
                head: user.head
            })
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Register new user
router.post('/register', async (req, res) => {
    try {
        const { role, name, email, password, studentId, department } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user based on role
        let user;
        if (role === 'student') {
            user = new Student({
                name,
                email,
                password: hashedPassword,
                studentId,
                department
            });
        } else if (role === 'department') {
            user = new Department({
                name,
                email,
                password: hashedPassword,
                department
            });
        } else {
            return res.status(400).json({ message: 'Invalid role' });
        }

        await user.save();

        // Generate token
        const token = jwt.sign(
            { userId: user._id, role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role,
                department: user.department
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Error registering user' });
    }
});

module.exports = router; 