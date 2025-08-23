const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

const resetClubPasswordDirect = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Get club email from command line argument
        const clubEmail = process.argv[2];
        const newPassword = process.argv[3] || 'ieee123'; // Default password if none provided

        if (!clubEmail) {
            console.log('Usage: node resetClubPasswordDirect.js <club_email> [new_password]');
            console.log('Example: node resetClubPasswordDirect.js ieee@college.edu mynewpassword');
            process.exit(1);
        }

        // Get the database connection
        const db = mongoose.connection.db;

        // Find the club in the clubs collection
        const clubsCollection = db.collection('clubs');
        const club = await clubsCollection.findOne({ email: clubEmail });

        if (!club) {
            console.log(`Club with email ${clubEmail} not found!`);
            console.log('Available clubs:');
            const allClubs = await clubsCollection.find({}).toArray();
            allClubs.forEach(c => console.log(`- ${c.name} (${c.email})`));
            process.exit(1);
        }

        console.log(`Found club: ${club.name} (${club.email})`);

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update the password directly in the collection
        await clubsCollection.updateOne(
            { email: clubEmail },
            { $set: { password: hashedPassword } }
        );

        console.log(`Password reset successfully for ${club.name}!`);
        console.log(`New password: ${newPassword}`);
        console.log('You can now login with this password.');

        process.exit(0);
    } catch (error) {
        console.error('Error resetting password:', error);
        process.exit(1);
    }
};

resetClubPasswordDirect(); 