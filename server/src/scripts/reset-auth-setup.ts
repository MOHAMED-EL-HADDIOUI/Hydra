import { initDb, getDb } from '../db/index.js';

initDb();
const db = getDb();
db.prepare('DELETE FROM users').run();
db.prepare('DELETE FROM sessions').run();
console.log('✅ All users and sessions cleared! Refresh your browser to access the initial setup screen.');
