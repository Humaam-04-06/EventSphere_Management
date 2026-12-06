import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Exhibitor from '../models/Exhibitor.js';
import Schedule from '../models/Schedule.js';
import Lead from '../models/Lead.js';
import Meeting from '../models/Meeting.js';
import Ticket from '../models/Ticket.js';
import Registration from '../models/Registration.js';
import { redactMongoUri } from '../config/security.js';
import {
  INITIAL_USERS,
  INITIAL_EXPOS,
  buildHallBooths,
  INITIAL_EXHIBITOR_RECORDS,
  INITIAL_SCHEDULES,
  INITIAL_LEADS,
  INITIAL_MEETINGS,
  INITIAL_TICKETS,
} from './initialCatalog.js';

dotenv.config();

const upgradeLegacyDuplicateHallBooths = async () => {
  const legacyChecks = [
    { hall: 'Hall B (Autonomous Mobility)', probeNumber: 'B-03', siblingNumber: 'B-07' },
    { hall: 'Hall C (Edge AI)', probeNumber: 'C-03', siblingNumber: 'C-07' },
  ];

  let upgraded = 0;
  for (const check of legacyChecks) {
    const [probe, sibling] = await Promise.all([
      Booth.findOne({ hall: check.hall, boothNumber: check.probeNumber }).lean(),
      Booth.findOne({ hall: check.hall, boothNumber: check.siblingNumber }).lean(),
    ]);
    if (
      probe &&
      sibling &&
      probe.bookedCompany === 'Unitree Robotics' &&
      sibling.bookedCompany === 'Figure AI'
    ) {
      const targetExpoId = probe.expoId || 'expo-robotics-2026';
      const replacementBooths = buildHallBooths(targetExpoId).filter(
        (b) => b.hall === check.hall
      );
      await Booth.deleteMany({ hall: check.hall });
      await Booth.insertMany(replacementBooths);
      upgraded += replacementBooths.length;
    }
  }
  if (upgraded > 0) {
    console.log(`[Seed] Upgraded ${upgraded} legacy duplicate Hall B/C booths`);
  }
};

export const ensureMultiSectorHallSeeded = async () => {
  const legacyName = 'Hall D (Innovation & Mixed Tech)';
  const hallDName = 'Hall D (Other)';

  const legacyCount = await Booth.countDocuments({ hall: legacyName });
  if (legacyCount > 0) {
    await Booth.updateMany({ hall: legacyName }, { $set: { hall: hallDName } });
    await Exhibitor.updateMany({ hall: legacyName }, { $set: { hall: hallDName } });
    await Expo.updateMany({ halls: legacyName }, { $set: { 'halls.$[el]': hallDName } }, { arrayFilters: [{ el: legacyName }] }).catch(() => {});
  }

  const existingCount = await Booth.countDocuments({ hall: hallDName });
  if (existingCount > 0) return { seeded: false };

  const primaryExpo = await Expo.findOne({}).sort({ createdAt: 1 });
  const targetExpoId = primaryExpo?._id || 'expo-robotics-2026';
  const hallDBooths = buildHallBooths(targetExpoId).filter((b) => b.hall === hallDName);
  if (hallDBooths.length > 0) {
    await Booth.insertMany(hallDBooths);
    if (primaryExpo && Array.isArray(primaryExpo.halls) && !primaryExpo.halls.includes(hallDName)) {
      primaryExpo.halls.push(hallDName);
      primaryExpo.totalBooths = (primaryExpo.totalBooths || 0) + hallDBooths.length;
      primaryExpo.availableBooths =
        (primaryExpo.availableBooths || 0) +
        hallDBooths.filter((b) => b.status === 'available').length;
      await primaryExpo.save();
    }
    console.log(`[Seed] Added ${hallDBooths.length} booths for ${hallDName}`);
  }
  return { seeded: true, count: hallDBooths.length };
};

/**
 * Populates MongoDB with complete EventSphere baseline records.
 * @param {boolean} resetExisting - When true, clears collections before seeding.
 */
export const seedDatabase = async (resetExisting = false) => {
  if (resetExisting) {
    await Promise.all([
      User.deleteMany({}),
      Expo.deleteMany({}),
      Booth.deleteMany({}),
      Exhibitor.deleteMany({}),
      Schedule.deleteMany({}),
      Lead.deleteMany({}),
      Meeting.deleteMany({}),
      Ticket.deleteMany({}),
      Registration.deleteMany({}),
    ]);
    console.log('[Seed] Cleared existing MongoDB collections');
  } else {
    const existingExpos = await Expo.countDocuments();
    const existingUsers = await User.countDocuments();
    if (existingExpos > 0 && existingUsers > 0) {
      await upgradeLegacyDuplicateHallBooths();
      await ensureMultiSectorHallSeeded();
      return { skipped: true };
    }
  }

  // 1. Users (create triggers bcrypt password hashing)
  const users = await User.create(INITIAL_USERS);

  // 2. Expos
  const expos = await Expo.insertMany(
    INITIAL_EXPOS.map((e) => ({
      ...e,
      createdBy: users[0]._id,
    }))
  );
  const primaryExpoId = expos[0]._id;

  // 3. Booths across Hall A, B, C
  const boothsData = buildHallBooths(primaryExpoId);
  const booths = await Booth.insertMany(boothsData);

  // 4. Exhibitors
  const exhibitors = await Exhibitor.insertMany(INITIAL_EXHIBITOR_RECORDS);

  // 5. Schedules
  const schedules = await Schedule.insertMany(
    INITIAL_SCHEDULES.map((s) => ({ ...s, expoId: primaryExpoId }))
  );

  // 6. Leads, Meetings, Tickets & Initial VIP Registration
  await Promise.all([
    Lead.insertMany(INITIAL_LEADS.map((l) => ({ ...l, expoId: primaryExpoId }))),
    Meeting.insertMany(INITIAL_MEETINGS),
    Ticket.insertMany(INITIAL_TICKETS),
    Registration.create({
      userId: users[2]._id,
      fullName: users[2].name,
      organization: users[2].company,
      email: users[2].email,
      expoId: primaryExpoId,
      passType: 'vip',
      passTierName: 'VIP Platinum All-Access',
      dynamicQrSeed: '0x9E7F4A2B',
      nfcTagId: 'NFC-424-DESFIRE-882410',
      clearanceZones: [
        'Main Stage Keynote Front Reserved Row 1-4',
        'VIP Founders & Institutional Investors Private Lounge',
        'Sub-180ms Biometric FastTrack Ingress Turnstiles',
      ],
      checkInStatus: true,
    }),
  ]);

  console.log(
    `[Seed] MongoDB Ready -> Users: ${users.length}, Expos: ${expos.length}, Booths: ${booths.length}, Exhibitors: ${exhibitors.length}, Sessions: ${schedules.length}`
  );
  return { skipped: false };
};

// Direct CLI execution (`npm run seed`)
const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('seed/seedData.js');

if (isDirectRun) {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';
  mongoose
    .connect(mongoURI, { serverSelectionTimeoutMS: 5000 })
    .then(async () => {
      console.log('[Seed] Connected to MongoDB:', redactMongoUri(mongoURI));
      await seedDatabase(true);
      console.log('[Seed] Full database seed complete!');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed Error] Could not connect to MongoDB:', err.message);
      console.log('Start MongoDB first (see setup guide) and re-run `npm run seed`.');
      process.exit(1);
    });
}
