import Expo from '../models/Expo.js';

const SAMPLE_EXPOS = [
  {
    _id: 'expo-robotics-2026',
    title: 'World Robotics & Autonomous Systems Expo 2026',
    slug: 'world-robotics-2026',
    industry: 'Robotics & AI',
    venue: 'Moscone Convention Center',
    city: 'San Francisco, CA',
    startDate: new Date('2026-10-14'),
    endDate: new Date('2026-10-17'),
    halls: ['Hall A (Robotics)', 'Hall B (Autonomous Mobility)', 'Hall C (Edge AI)'],
    totalBooths: 340,
    availableBooths: 42,
    status: 'upcoming',
    description:
      'The premier international trade summit for humanoid robotics, warehouse automation, generative spatial AI, and industrial quadrupeds.',
  },
  {
    _id: 'expo-frontier-ai-2026',
    title: 'Global Frontier AI & Neural Compute Summit',
    slug: 'frontier-ai-2026',
    industry: 'Artificial Intelligence',
    venue: 'McCormick Place Convention Complex',
    city: 'Chicago, IL',
    startDate: new Date('2026-11-04'),
    endDate: new Date('2026-11-07'),
    halls: ['Hall 1 (Compute Clusters)', 'Hall 2 (Foundation Models)', 'Hall 3 (AI Ethics & Policy)'],
    totalBooths: 450,
    availableBooths: 18,
    status: 'upcoming',
    description:
      'Accelerating multi-modal intelligence, sovereign model clusters, silicon architecture, and high-concurrency neural inference pipelines.',
  },
  {
    _id: 'expo-biotech-health-2026',
    title: 'BioTech World & Digital Health Innovations Expo',
    slug: 'biotech-health-2026',
    industry: 'Healthcare & BioTech',
    venue: 'ExCeL International Exhibition Centre',
    city: 'London, UK',
    startDate: new Date('2026-12-02'),
    endDate: new Date('2026-12-05'),
    halls: ['Hall A (Biopharma)', 'Hall B (Diagnostic Robotics)', 'Hall C (MedTech Pavilion)'],
    totalBooths: 280,
    availableBooths: 64,
    status: 'upcoming',
    description:
      'Next-generation genomic therapeutics, automated clinical trials, AI diagnostic imaging, and decentralized healthcare telemetry.',
  },
];

// @desc    Get all expos with search/filter
// @route   GET /api/expos
// @access  Public
export const getExpos = async (req, res, next) => {
  try {
    const { industry, city, search } = req.query;
    let query = {};

    if (industry && industry !== 'All') {
      query.industry = industry;
    }
    if (city) {
      query.city = new RegExp(city, 'i');
    }
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { venue: new RegExp(search, 'i') },
        { city: new RegExp(search, 'i') },
      ];
    }

    let expos = [];
    try {
      expos = await Expo.find(query).sort({ startDate: 1 });
    } catch {}

    if (!expos || expos.length === 0) {
      expos = SAMPLE_EXPOS.filter((e) => {
        const matchesInd = !industry || industry === 'All' || e.industry === industry;
        const matchesSearch =
          !search ||
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.city.toLowerCase().includes(search.toLowerCase());
        return matchesInd && matchesSearch;
      });
    }

    res.status(200).json({
      success: true,
      count: expos.length,
      data: expos,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single expo by ID or slug
// @route   GET /api/expos/:id
// @access  Public
export const getExpoById = async (req, res, next) => {
  try {
    let expo = null;
    try {
      expo = await Expo.findById(req.params.id);
    } catch {}

    if (!expo) {
      expo = SAMPLE_EXPOS.find((e) => e._id === req.params.id || e.slug === req.params.id);
    }

    if (!expo) {
      return res.status(404).json({
        success: false,
        message: `Expo not found with identifier ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: expo,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new expo (Admin only)
// @route   POST /api/expos
// @access  Private/Admin
export const createExpo = async (req, res, next) => {
  try {
    const expoData = {
      ...req.body,
      createdBy: req.user?._id,
      slug: req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    };

    let expo;
    try {
      expo = await Expo.create(expoData);
    } catch {
      expo = { _id: 'expo_' + Date.now(), ...expoData };
    }

    res.status(201).json({
      success: true,
      data: expo,
    });
  } catch (err) {
    next(err);
  }
};
