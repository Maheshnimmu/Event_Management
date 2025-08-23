const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const migrateClubsToCollection = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;

        // Get clubs from users collection
        const usersCollection = db.collection('users');
        const clubsCollection = db.collection('clubs');

        console.log('Finding clubs in users collection...');
        const clubs = await usersCollection.find({ role: 'club' }).toArray();

        if (clubs.length === 0) {
            console.log('No clubs found in users collection');
            process.exit(0);
        }

        console.log(`Found ${clubs.length} clubs to migrate:`);
        clubs.forEach(club => console.log(`- ${club.name} (${club.email})`));

        // Create clubs collection if it doesn't exist
        const collections = await db.listCollections().toArray();
        const clubsCollectionExists = collections.some(col => col.name === 'clubs');

        if (!clubsCollectionExists) {
            console.log('Creating clubs collection...');
        }

        // Migrate each club
        for (const club of clubs) {
            console.log(`Migrating ${club.name}...`);

            // Prepare club document for clubs collection
            const clubDoc = {
                _id: club._id, // Keep the same ID
                name: club.name,
                email: club.email,
                password: club.password,
                description: club.description || `${club.name} Club`,
                category: club.category || 'General',
                facultyAdvisor: club.facultyAdvisor || {
                    name: 'Faculty Advisor',
                    email: 'advisor@college.edu'
                },
                members: club.members || [],
                role: 'club',
                isActive: club.isActive !== undefined ? club.isActive : true,
                createdAt: club.createdAt || new Date(),
                updatedAt: new Date()
            };

            // Insert into clubs collection
            await clubsCollection.insertOne(clubDoc);
            console.log(`✓ ${club.name} migrated successfully`);
        }

        console.log('\nMigration completed successfully!');
        console.log(`Migrated ${clubs.length} clubs to clubs collection`);

        // Show final clubs collection
        const finalClubs = await clubsCollection.find({}).toArray();
        console.log('\nClubs in clubs collection:');
        finalClubs.forEach(club => console.log(`- ${club.name} (${club.email})`));

        process.exit(0);
    } catch (error) {
        console.error('Error during migration:', error);
        process.exit(1);
    }
};

migrateClubsToCollection(); 