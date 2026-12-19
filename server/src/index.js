import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const app = createApp({ serveClient: true });
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`ThunderCart API ready on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error('Failed to connect to MongoDB:', error.message);
    console.error('Is MongoDB running? Start it with: docker compose up -d');
    process.exit(1);
  });
