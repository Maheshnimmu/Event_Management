const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Department = require('../models/Department');

const addDepartment = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/event_management', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        // Check if IT department already exists
        const existingDepartment = await Department.findOne({ email: 'it@gmail.com' });
        if (existingDepartment) {
            console.log('IT department already exists');
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);

        // Create IT department
        const department = new Department({
            name: 'Information Technology',
            code: 'IT',
            head: {
                name: 'Dr. John Doe',
                email: 'john.doe@university.edu',
                designation: 'Department Head'
            },
            contactInfo: {
                phone: '+1-234-567-8901',
                address: 'Engineering Building, Room 102'
            },
            email: 'it@gmail.com',
            password: hashedPassword,
            role: 'department',
            isActive: true,
            userType: 'Department'
        });

        await department.save();
        console.log('IT department added successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error adding IT department:', error);
        process.exit(1);
    }
};

addDepartment(); 