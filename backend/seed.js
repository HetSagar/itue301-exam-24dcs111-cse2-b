require('dotenv').config();
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

async function seed() {
  await connectDB();
  const hubs = [
    { name: 'Andheri Central Hub', city: 'Mumbai', pincode: '400053', isOperational: true },
    { name: 'Koramangala Hub', city: 'Bengaluru', pincode: '560034', isOperational: true },
    { name: 'Park Street Hub', city: 'Kolkata', pincode: '700016', isOperational: false }
  ];
  for (const hub of hubs) await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true });
  console.log(`[SEED] ${hubs.length} hubs ready`);
  process.exit(0);
}

seed().catch((error) => {
  console.error('[SEED] Failed:', error.message);
  process.exit(1);
});
