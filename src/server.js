require('dotenv').config();
const app       = require('./app');
const connectDB = require('./config/database');
const { startCleanupJob } = require('./jobs/cleanup.job');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n✅  SecureShare running → http://localhost:${PORT}`);
    console.log(`🗄️   MongoDB connected`);
    startCleanupJob();
    console.log(`⏱️   Cleanup cron job started\n`);
  });
}).catch(err => {
  console.error('❌  Failed to connect to MongoDB:', err.message);
  process.exit(1);
});
