import 'dotenv/config';
import { initDb, closeDb } from './index.js';

initDb()
  .catch((error) => {
    console.error('Failed to initialise the database:', error.message);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
