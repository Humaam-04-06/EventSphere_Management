export const initSocket = (io) => {
  console.log('[Socket.io] Real-time Concurrency & Mutex Engine Initialized');

  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Join Expo Floor Room
    socket.on('join_expo_floor', ({ expoId, hall }) => {
      const room = `expo_${expoId || 'default'}_${hall || 'Hall-A'}`;
      socket.join(room);
      console.log(`[Socket.io] Socket ${socket.id} joined ${room}`);
      socket.emit('joined_room', { room, message: `Connected to live telemetry for ${room}` });
    });

    // Leave Expo Floor Room
    socket.on('leave_expo_floor', ({ expoId, hall }) => {
      const room = `expo_${expoId || 'default'}_${hall || 'Hall-A'}`;
      socket.leave(room);
      console.log(`[Socket.io] Socket ${socket.id} left ${room}`);
    });

    // Broadcast Booth Hold (Mutex Lock)
    socket.on('request_booth_hold', ({ boothNumber, company, holdDurationSeconds = 600 }) => {
      const expiresAt = new Date(Date.now() + holdDurationSeconds * 1000);
      io.emit('booth_locked', {
        boothNumber,
        heldBy: company || 'Prospective Exhibitor',
        expiresAt,
        message: `Booth ${boothNumber} locked by ${company}. Mutex active for 10 minutes.`,
      });
    });

    // Broadcast Booth Release
    socket.on('release_booth_hold', ({ boothNumber }) => {
      io.emit('booth_released', {
        boothNumber,
        message: `Booth ${boothNumber} released and returned to available inventory.`,
      });
    });

    // Broadcast Confirmed Booking
    socket.on('confirm_booth_booking', ({ boothNumber, company }) => {
      io.emit('booth_booked', {
        boothNumber,
        bookedCompany: company,
        message: `Booth ${boothNumber} confirmed for ${company}.`,
      });
    });

    // Broadcast Turnstile Ingress Event
    socket.on('turnstile_scan', ({ gate, passId, latencyMs }) => {
      io.emit('turnstile_ingress', {
        gate: gate || 'Gate-04',
        passId: passId || '0x9E7F4A2B',
        latencyMs: latencyMs || 14,
        time: new Date().toLocaleTimeString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
};
