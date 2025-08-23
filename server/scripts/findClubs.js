const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const findClubs = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        console.log('Database name:', mongoose.connection.name);
        console.log('Connection string:', process.env.MONGODB_URI);

        const db = mongoose.connection.db;

        // List all collections
        const collections = await db.listCollections().toArray();
        console.log('\nAvailable collections:');
        collections.forEach(col => console.log('- ' + col.name));

        // Search for clubs in each collection
        for (const collection of collections) {
            console.log(`\nSearching in collection: ${collection.name}`);

            try {
                // Search for any document with role: 'club' or email containing 'college.edu'
                const results = await db.collection(collection.name).find({
                    $or: [
                        { role: 'club' },
                        { email: { $regex: 'college.edu', $options: 'i' } },
                        { email: { $regex: 'gmail.com', $options: 'i' } }
                    ]
                }).toArray();

                if (results.length > 0) {
                    console.log(`Found ${results.length} potential clubs:`);
                    results.forEach(doc => {
                        console.log(`  - ${doc.name || doc.email || 'Unknown'} (${doc.email}) - Role: ${doc.role || 'Unknown'}`);
                    });
                } else {
                    console.log('No clubs found in this collection');
                }
            } catch (err) {
                console.log(`Error searching collection ${collection.name}:`, err.message);
            }
        }

        // Also check if there are any databases with similar names
        const adminDb = mongoose.connection.db.admin();
        const dbList = await adminDb.listDatabases();
        console.log('\nAvailable databases:');
        dbList.databases.forEach(dbInfo => {
            if (dbInfo.name.includes('event') || dbInfo.name.includes('club') || dbInfo.name.includes('college')) {
                console.log(`- ${dbInfo.name} (${dbInfo.sizeOnDisk} bytes)`);
            }
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

findClubs(); 