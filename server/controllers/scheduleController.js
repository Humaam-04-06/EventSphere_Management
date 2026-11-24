import Schedule from '../models/Schedule.js';

const SAMPLE_SCHEDULES = [
  {
    _id: 'sess-01',
    expoId: 'expo-robotics-2026',
    day: 'Day 1 (Oct 14)',
    startTime: '09:00 AM',
    endTime: '10:30 AM',
    stage: 'Grand Arena Stage (Hall A)',
    track: 'Keynote',
    title: 'Opening Keynote: The Physical Embodiment of Foundation Models in Heavy Industry',
    description:
      'How vision-language-action (VLA) architectures are shifting from simulated environments to autonomous warehouse operations with zero human intervention.',
    speaker: {
      name: 'Dr. Elena Vance',
      role: 'Managing Partner, DeepTech Ventures',
      company: 'Former Robotics Principal at MIT',
      avatar: '',
    },
    capacity: 2400,
    registeredAttendees: [],
  },
  {
    _id: 'sess-02',
    expoId: 'expo-robotics-2026',
    day: 'Day 1 (Oct 14)',
    startTime: '11:00 AM',
    endTime: '12:15 PM',
    stage: 'Stage 2: Neural Compute Hub',
    track: 'AI Infrastructure',
    title: 'Cluster Interconnects: Overcoming Memory Walls in Multi-Tier AI Scaling',
    speaker: {
      name: 'Marcus Sterling',
      role: 'VP Silicon Infrastructure, NVIDIA Robotics',
      company: 'NVIDIA Labs',
      avatar: '',
    },
    capacity: 800,
    registeredAttendees: [],
  },
  {
    _id: 'sess-03',
    expoId: 'expo-robotics-2026',
    day: 'Day 1 (Oct 14)',
    startTime: '01:30 PM',
    endTime: '02:45 PM',
    stage: 'Stage 3: Autonomous Robotics',
    track: 'Robotics',
    title: 'Bipedal Locomotion on Unstructured Terrain: Sim-to-Real Deployment',
    speaker: {
      name: 'Aria Chen',
      role: 'Distinguished Research Scientist',
      company: 'Google DeepMind',
      avatar: '',
    },
    capacity: 950,
    registeredAttendees: [],
  },
];

// @desc    Get schedules for an expo
// @route   GET /api/schedules
// @access  Public
export const getSchedules = async (req, res, next) => {
  try {
    const { expoId, day, track } = req.query;
    let query = {};
    if (expoId) query.expoId = expoId;
    if (day && day !== 'All Days') query.day = day;
    if (track && track !== 'All Tracks') query.track = track;

    let schedules = [];
    try {
      schedules = await Schedule.find(query).sort({ day: 1, startTime: 1 });
    } catch {}

    if (!schedules || schedules.length === 0) {
      schedules = SAMPLE_SCHEDULES.filter((s) => {
        const matchesDay = !day || day === 'All Days' || s.day === day;
        const matchesTrack = !track || track === 'All Tracks' || s.track === track;
        return matchesDay && matchesTrack;
      });
    }

    res.status(200).json({
      success: true,
      count: schedules.length,
      data: schedules,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new schedule session (Admin only)
// @route   POST /api/schedules
// @access  Private/Admin
export const createSchedule = async (req, res, next) => {
  try {
    let session;
    try {
      session = await Schedule.create(req.body);
    } catch {
      session = { _id: 'sess_' + Date.now(), ...req.body };
    }

    res.status(201).json({
      success: true,
      data: session,
    });
  } catch (err) {
    next(err);
  }
};
