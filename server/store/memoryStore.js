import {
  INITIAL_EXPOS,
  buildHallBooths,
  INITIAL_EXHIBITOR_RECORDS,
  INITIAL_SCHEDULES,
  INITIAL_LEADS,
  INITIAL_MEETINGS,
  INITIAL_TICKETS,
} from '../seed/initialCatalog.js';

/**
 * Shared Mutable Memory Store
 * Used seamlessly when MongoDB is disconnected so all CRUD operations remain reactive across endpoints.
 */
export const memoryStore = {
  expos: INITIAL_EXPOS.map((e) => ({ ...e, _id: e.id })),
  booths: buildHallBooths('expo-robotics-2026').map((b, i) => ({
    ...b,
    _id: `bth_${b.boothNumber}_${i}`,
  })),
  exhibitors: INITIAL_EXHIBITOR_RECORDS.map((ex, i) => ({
    ...ex,
    _id: `exh_${i + 1}`,
  })),
  schedules: INITIAL_SCHEDULES.map((s, i) => ({
    ...s,
    _id: `sess_${i + 1}`,
    registeredAttendees: [],
  })),
  leads: INITIAL_LEADS.map((l, i) => ({
    ...l,
    _id: `lead_${i + 1}`,
  })),
  meetings: INITIAL_MEETINGS.map((m, i) => ({
    ...m,
    _id: `meet_${i + 1}`,
  })),
  tickets: INITIAL_TICKETS.map((t, i) => ({
    ...t,
    _id: `tkt_${i + 1}`,
  })),
  registrations: [
    {
      _id: 'reg_vip_elena',
      userId: 'elena.vance@deeptech.io',
      fullName: 'Dr. Elena Vance',
      organization: 'DeepTech Ventures',
      email: 'elena.vance@deeptech.io',
      expoId: 'expo-robotics-2026',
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
    },
  ],
};

export default memoryStore;
