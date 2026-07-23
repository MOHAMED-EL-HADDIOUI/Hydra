import path from 'path';
import fs from 'fs';
import { initDb, getDb } from '../db/index.js';
import { hashPassword } from '../lib/password.js';

const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log('Usage: npx tsx server/src/scripts/reset-password.ts <email> <newPassword>');
  process.exit(1);
}

const normalizedEmail = email.trim().toLowerCase();
const newHash = hashPassword(newPassword);

// 1. Update Server DB (server/data/hydra.db)
initDb();
const serverDb = getDb();
let serverUser = serverDb.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(normalizedEmail) as { id: number } | undefined;

if (serverUser) {
  serverDb.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, serverUser.id);
  serverDb.prepare('DELETE FROM sessions WHERE user_id = ?').run(serverUser.id);
  console.log(`✅ Updated password for ${normalizedEmail} in Server DB (server/data/hydra.db)`);
} else {
  const res = serverDb.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(normalizedEmail, newHash);
  console.log(`✅ Created account for ${normalizedEmail} in Server DB (server/data/hydra.db)`);
}

// 2. Update Desktop DB if it exists (AppData/Roaming/Hydra/hydra.db)
const appData = process.env.APPDATA || (process.platform === 'darwin' ? path.join(process.env.HOME || '', 'Library/Application Support') : '');
if (appData) {
  const desktopDbPath = path.join(appData, 'Hydra', 'hydra.db');
  if (fs.existsSync(desktopDbPath)) {
    try {
      initDb(desktopDbPath);
      const desktopDb = getDb();
      let desktopUser = desktopDb.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(normalizedEmail) as { id: number } | undefined;
      if (desktopUser) {
        desktopDb.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, desktopUser.id);
        desktopDb.prepare('DELETE FROM sessions WHERE user_id = ?').run(desktopUser.id);
        console.log(`✅ Updated password for ${normalizedEmail} in Desktop App DB (${desktopDbPath})`);
      } else {
        desktopDb.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(normalizedEmail, newHash);
        console.log(`✅ Created account for ${normalizedEmail} in Desktop App DB (${desktopDbPath})`);
      }
    } catch (err: any) {
      console.log(`Note: Desktop DB reset skipped (${err.message})`);
    }
  }
}

console.log(`\n🎉 You can now log into both Web (port 5173/3001) and Desktop (port 31415) using:\nEmail: ${normalizedEmail}\nPassword: ${newPassword}`);
