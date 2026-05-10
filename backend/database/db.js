const mongoose = require('mongoose');

const connectToDB = async () => {
    try {
        const uri = process.env.MONGO_URI;
        await mongoose.connect(uri);
        
        // Extract host and DB name for clearer logging
        const connectionInfo = uri ? uri.split('@').pop().split('?')[0] : 'local instance';
        console.log(`✅ Connected to MongoDB: ${connectionInfo}`);
    } catch (error) {
        console.error('❌ CRITICAL: MongoDB Connection Failed!');
        console.error('Check if your local MongoDB service is running (mongod).');
        console.error('Details:', error.message);
        // We log details but don't exit to allow for potential runtime fixes/restarts
    }
};

module.exports = { connectToDB };
