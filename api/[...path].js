import { createApp } from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';

const app = createApp();
let dbPromise;

export default async function handler(req, res) {
  // Reuse the connection across warm invocations of this serverless function.
  if (!dbPromise) dbPromise = connectDB();
  try {
    await dbPromise;
  } catch (error) {
    dbPromise = undefined;
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Database connection failed' }));
    return;
  }
  return app(req, res);
}
