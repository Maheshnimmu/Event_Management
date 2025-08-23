const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Club = require('../models/Club');
const dotenv = require('dotenv');

dotenv.config();

const resetClubPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Get club email from command line argument
        const clubEmail = process.argv[2];
        const newPassword = process.argv[3] || '123456'; // Default password if none provided

        if (!clubEmail) {
            console.log('Usage: node resetClubPassword.js <club_email> [new_password]');
            console.log('Example: node resetClubPassword.js myclub@gmail.com mynewpassword');
            process.exit(1);
        }

        // Find the club
        const club = await Club.findOne({ email: clubEmail });

        if (!club) {
            console.log(`Club with email ${clubEmail} not found!`);
            process.exit(1);
        }

        console.log(`Found club: ${club.name} (${club.email})`);

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update the password
        club.password = hashedPassword;
        await club.save();

        console.log(`Password reset successfully for ${club.name}!`);
        console.log(`New password: ${newPassword}`);
        console.log('You can now login with this password.');

        process.exit(0);
    } catch (error) {
        console.error('Error resetting password:', error);
        process.exit(1);
    }
};

resetClubPassword(); 