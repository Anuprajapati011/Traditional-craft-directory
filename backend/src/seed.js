require('dotenv').config();
const { initDatabase, resetAllData, getDbMode } = require('./db');

async function run() {
  await initDatabase();
  await resetAllData();
  console.log(`Seed complete using database mode: ${getDbMode()}`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
