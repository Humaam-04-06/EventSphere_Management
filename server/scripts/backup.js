import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB, isDBConnected } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';
import User from '../models/User.js';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Exhibitor from '../models/Exhibitor.js';
import Schedule from '../models/Schedule.js';
import Registration from '../models/Registration.js';
import Lead from '../models/Lead.js';
import Meeting from '../models/Meeting.js';
import Ticket from '../models/Ticket.js';

dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKUP_DIR = path.resolve(__dirname, '../backups');

const parseFlag = (name, defaultValue) => {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : defaultValue;
};

export async function runBackup({ outputDir = BACKUP_DIR, keepCount = 7 } = {}) {
  await connectDB();

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `eventsphere-backup-${timestamp}.json`;

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  let snapshotData;
  if (isDBConnected()) {
    const [users, expos, booths, exhibitors, schedules, registrations, leads, meetings, tickets] =
      await Promise.all([
        User.find().select('-password -resetPasswordToken -resetPasswordExpire').lean(),
        Expo.find().lean(),
        Booth.find().lean(),
        Exhibitor.find().lean(),
        Schedule.find().lean(),
        Registration.find().lean(),
        Lead.find().lean(),
        Meeting.find().lean(),
        Ticket.find().lean(),
      ]);

    snapshotData = {
      source: 'mongodb',
      database: mongoose.connection.name,
      createdAt: new Date().toISOString(),
      collections: {
        users,
        expos,
        booths,
        exhibitors,
        schedules,
        registrations,
        leads,
        meetings,
        tickets,
      },
    };
  } else {
    snapshotData = {
      source: 'memoryStore',
      database: 'offline-fallback',
      createdAt: new Date().toISOString(),
      collections: {
        expos: memoryStore.expos,
        booths: memoryStore.booths,
        exhibitors: memoryStore.exhibitors,
        schedules: memoryStore.schedules,
        registrations: memoryStore.registrations,
        leads: memoryStore.leads,
        meetings: memoryStore.meetings,
        tickets: memoryStore.tickets,
      },
    };
  }

  const targetPath = path.join(outputDir, fileName);
  fs.writeFileSync(targetPath, JSON.stringify(snapshotData, null, 2), 'utf-8');

  // Prune old backups beyond retention count
  const files = fs
    .readdirSync(outputDir)
    .filter((f) => f.startsWith('eventsphere-backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  const pruned = [];
  for (const oldFile of files.slice(keepCount)) {
    fs.unlinkSync(path.join(outputDir, oldFile));
    pruned.push(oldFile);
  }

  return {
    filePath: targetPath,
    source: snapshotData.source,
    counts: Object.fromEntries(
      Object.entries(snapshotData.collections).map(([k, v]) => [k, v.length])
    ),
    pruned,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const keepCount = Math.max(1, Number(parseFlag('keep', '7')) || 7);
  runBackup({ keepCount })
    .then(async (result) => {
      console.log(`[Backup] Completed (${result.source}): ${result.filePath}`);
      console.log('[Backup] Record Counts:', JSON.stringify(result.counts));
      if (result.pruned.length > 0) {
        console.log(`[Backup] Pruned ${result.pruned.length} older snapshot(s).`);
      }
      if (isDBConnected()) {
        await mongoose.disconnect();
      }
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Backup Error]', err.message);
      if (isDBConnected()) {
        await mongoose.disconnect();
      }
      process.exit(1);
    });
}
