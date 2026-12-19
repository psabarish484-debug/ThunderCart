import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './db/index.js';

const app = createApp({ serveClient: true });
const PORT = process.env.PORT || 5000;

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`ThunderCart API ready on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error('Failed to connect to PostgreSQL:', error.message);
    console.error('Is PostgreSQL running? Start it with: docker compose up -d');
    process.exit(1);
  });
