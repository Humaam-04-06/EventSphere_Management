import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Schedule from '../models/Schedule.js';

dotenv.config();

const seedAll = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  try {
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 4000 });
    console.log('[Seed] Connected to MongoDB');

    // Clean existing records
    await User.deleteMany({});
    await Expo.deleteMany({});
    await Booth.deleteMany({});
    await Schedule.deleteMany({});
    console.log('[Seed] Cleared existing data');

    // 1. Seed Users
    const users = await User.create([
      {
        name: 'EventSphere Admin',
        email: 'admin@eventsphere.io',
        password: 'adminPassword123!',
        role: 'admin',
        company: 'EventSphere Management Inc.',
      },
      {
        name: 'Marcus Sterling',
        email: 'marcus@nvidia-robotics.com',
        password: 'exhibitorPassword123!',
        role: 'exhibitor',
        company: 'NVIDIA Robotics Labs',
      },
      {
        name: 'Dr. Elena Vance',
        email: 'elena.vance@deeptech.io',
        password: 'attendeePassword123!',
        role: 'attendee',
        company: 'DeepTech Ventures',
      },
    ]);
    console.log(`[Seed] Seeded ${users.length} Users`);

    // 2. Seed Primary Expo
    const expo = await Expo.create({
      title: 'World Robotics & Autonomous Systems Expo 2026',
      slug: 'world-robotics-2026',
      industry: 'Robotics & AI',
      venue: 'Moscone Convention Center',
      city: 'San Francisco, CA',
      startDate: new Date('2026-10-14'),
      endDate: new Date('2026-10-17'),
      halls: ['Hall A (Robotics)', 'Hall B (Autonomous Mobility)', 'Hall C (Edge AI)'],
      totalBooths: 48,
      availableBooths: 38,
      status: 'upcoming',
      createdBy: users[0]._id,
      description:
        'The premier international trade summit for humanoid robotics, warehouse automation, generative spatial AI, and industrial quadrupeds.',
    });
    console.log(`[Seed] Seeded Primary Expo: ${expo.title}`);

    // 3. Seed 48 Hall A Booths
    const boothsData = Array.from({ length: 48 }, (_, i) => {
      const num = i + 1;
      const isIsland = num === 14 || num === 15 || num === 34 || num === 35;
      const isCorner = num === 1 || num === 8 || num === 41 || num === 48;
      const isBooked = [3, 7, 18, 22].includes(num);

      return {
        expoId: expo._id,
        hall: 'Hall A',
        boothNumber: `A-${num < 10 ? '0' + num : num}`,
        type: isIsland ? 'island' : isCorner ? 'corner' : 'standard',
        dimensions: isIsland ? '20ft × 20ft (400 sq ft)' : isCorner ? '15ft × 15ft (225 sq ft)' : '10ft × 10ft (100 sq ft)',
        price: isIsland ? 12500 : isCorner ? 6800 : 4200,
        power: isIsland ? '100A 3-Phase + Dedicated Fiber' : '30A 120V + Dual GigE Drops',
        status: isBooked ? 'booked' : 'available',
        bookedCompany: isBooked ? (num === 3 ? 'Unitree Robotics' : num === 7 ? 'Figure AI' : 'Tesla Robotics') : null,
      };
    });

    const booths = await Booth.insertMany(boothsData);
    console.log(`[Seed] Seeded ${booths.length} Booths for Hall A`);

    // 4. Seed Schedule Sessions
    const schedules = await Schedule.create([
      {
        expoId: expo._id,
        day: 'Day 1 (Oct 14)',
        startTime: '09:00 AM',
        endTime: '10:30 AM',
        stage: 'Grand Arena Stage (Hall A)',
        track: 'Keynote',
        title: 'Opening Keynote: Physical Embodiment of Foundation Models in Industry',
        description: 'VLA neural architectures applied to warehouse automation.',
        speaker: {
          name: 'Dr. Elena Vance',
          role: 'Managing Partner, DeepTech Ventures',
          company: 'Former Robotics Principal at MIT',
        },
        capacity: 2400,
      },
      {
        expoId: expo._id,
        day: 'Day 1 (Oct 14)',
        startTime: '11:00 AM',
        endTime: '12:15 PM',
        stage: 'Stage 2: Neural Compute Hub',
        track: 'AI Infrastructure',
        title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
        description: 'Architecting optical interconnects and ultra-low latency InfiniBand fabrics.',
        speaker: {
          name: 'Marcus Sterling',
          role: 'VP Silicon Infrastructure',
          company: 'NVIDIA Labs',
        },
        capacity: 800,
      },
    ]);
    console.log(`[Seed] Seeded ${schedules.length} Sessions`);

    console.log('[Seed] Database Seeding Complete!');
    process.exit(0);
  } catch (err) {
    console.warn('[Seed Notice]', err.message);
    console.log('[Seed Notice] When MongoDB is active, run npm run seed to populate.');
    process.exit(0);
  }
};

seedAll();
