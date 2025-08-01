const mongoose = require('mongoose');
const Department = require('../models/Department');

const removeDepartment = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/event_management', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        const result = await Department.deleteOne({ email: 'it@gmail.com' });
        if (result.deletedCount > 0) {
            console.log('IT department removed successfully');
        } else {
            console.log('IT department not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error removing IT department:', error);
        process.exit(1);
    }
};

removeDepartment(); 