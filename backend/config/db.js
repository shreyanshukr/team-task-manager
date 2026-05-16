const mongoose = require('mongoose');

const isPlaceholder = (uri) =>
  !uri ||
  uri.includes('REPLACE_USER') ||
  uri.includes('REPLACE_PASS') ||
  uri.includes('<username>') ||
  uri.includes('<password>');

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;

    if (isPlaceholder(uri)) {
      // ── Dev fallback: spin up an in-memory MongoDB instance ──
      console.log('⚠️  No valid MONGO_URI found — using in-memory MongoDB for local testing.');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      console.log(`📦 In-memory MongoDB running at: ${uri}`);

      // Graceful shutdown
      process.on('SIGINT',  async () => { await mongod.stop(); process.exit(0); });
      process.on('SIGTERM', async () => { await mongod.stop(); process.exit(0); });
    }

    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
