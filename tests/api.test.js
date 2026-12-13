const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createServer } = require('../server');

async function request(baseUrl, method, route, body) {
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'adssu-test-'));
  const dataFile = path.join(tempDir, 'campus_connect.json');
  const server = createServer(dataFile);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health & seed users
    const health = await request(baseUrl, 'GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');

    const usersRes = await request(baseUrl, 'GET', '/api/users');
    assert.strictEqual(usersRes.status, 200);
    assert.ok(usersRes.data.users.length >= 3);

    // 1b. Auth login & register
    const loginOk = await request(baseUrl, 'POST', '/api/auth/login', {
      identifier: '2024-00142',
      password: 'adssu123'
    });
    assert.strictEqual(loginOk.status, 200);
    assert.strictEqual(loginOk.data.user.id, 'stu-2024-00142');

    const loginBad = await request(baseUrl, 'POST', '/api/auth/login', {
      identifier: '2024-00142',
      password: 'wrong'
    });
    assert.strictEqual(loginBad.status, 401);

    const regOk = await request(baseUrl, 'POST', '/api/auth/register', {
      studentId: '2024-00888',
      name: 'New Student',
      email: 'new.student@adssu.edu.ph',
      password: 'secret'
    });
    assert.strictEqual(regOk.status, 201);
    assert.strictEqual(regOk.data.user.studentId, '2024-00888');

    // 2. Event Listings & Scheduling (Create + Update + Filter)
    const startTime = new Date(Date.now() + 3 * 3600 * 1000).toISOString();
    const endTime = new Date(Date.now() + 5 * 3600 * 1000).toISOString();
    const createRes = await request(baseUrl, 'POST', '/api/events', {
      title: 'ADSSU Robotics Showcase',
      category: 'Tech',
      venue: 'Engineering Lab 2',
      startTime,
      endTime,
      capacity: 50,
      checkInCode: 'ROBO26',
      description: 'Student robotics exhibit.',
      schedule: [{ time: '02:00 PM', activity: 'Bot Demo' }],
      organizerId: 'org-ssc-01'
    });
    assert.strictEqual(createRes.status, 201);
    const createdEventId = createRes.data.event.id;

    const listTech = await request(baseUrl, 'GET', '/api/events?category=Tech&search=Robotics&userId=stu-2024-00142');
    assert.strictEqual(listTech.status, 200);
    assert.strictEqual(listTech.data.events.length, 1);
    assert.strictEqual(listTech.data.events[0].id, createdEventId);

    // 3. Participant Registration & Cancellation
    const joinRes = await request(baseUrl, 'POST', `/api/events/${createdEventId}/register`, {
      userId: 'stu-2024-00142'
    });
    assert.strictEqual(joinRes.status, 200);
    assert.strictEqual(joinRes.data.event.isRegistered, true);

    const dupJoin = await request(baseUrl, 'POST', `/api/events/${createdEventId}/register`, {
      userId: 'stu-2024-00142'
    });
    assert.strictEqual(dupJoin.status, 409);

    // Update schedule triggers notification to registrant
    const updateEvt = await request(baseUrl, 'PUT', `/api/events/${createdEventId}`, {
      venue: 'ADSSU Main Gym',
      status: 'ongoing',
      actorId: 'org-ssc-01'
    });
    assert.strictEqual(updateEvt.status, 200);
    assert.strictEqual(updateEvt.data.event.venue, 'ADSSU Main Gym');

    // 4. Attendance Recording (invalid code rejected, valid code accepted, organizer roster)
    const badCheckIn = await request(baseUrl, 'POST', `/api/events/${createdEventId}/attendance`, {
      userId: 'stu-2024-00142',
      status: 'present',
      method: 'QR/Code',
      checkInCode: 'WRONG'
    });
    assert.strictEqual(badCheckIn.status, 400);

    const goodCheckIn = await request(baseUrl, 'POST', `/api/events/${createdEventId}/attendance`, {
      userId: 'stu-2024-00142',
      status: 'present',
      method: 'QR/Code',
      checkInCode: 'ROBO26'
    });
    assert.strictEqual(goodCheckIn.status, 200);
    assert.strictEqual(goodCheckIn.data.attendance.status, 'present');

    const rosterRes = await request(baseUrl, 'GET', `/api/events/${createdEventId}/roster`);
    assert.strictEqual(rosterRes.status, 200);
    assert.strictEqual(rosterRes.data.roster.length, 1);
    assert.strictEqual(rosterRes.data.roster[0].attendanceStatus, 'present');

    // Cancel registration on another event (evt-leadership-camp)
    const cancelRes = await request(baseUrl, 'POST', '/api/events/evt-leadership-camp/cancel', {
      userId: 'stu-2024-00142'
    });
    assert.strictEqual(cancelRes.status, 200);
    assert.strictEqual(cancelRes.data.event.isRegistered, false);

    // 5. Notification System (Reminders + Mark Read)
    const remRes = await request(baseUrl, 'POST', '/api/notifications/check-reminders', {
      userId: 'stu-2024-00142'
    });
    assert.strictEqual(remRes.status, 200);
    assert.ok(remRes.data.notifications.some((n) => n.eventId === createdEventId && n.type === 'reminder'));

    const readAllRes = await request(baseUrl, 'POST', '/api/notifications/all/read', {
      userId: 'stu-2024-00142'
    });
    assert.strictEqual(readAllRes.status, 200);
    assert.strictEqual(readAllRes.data.unreadCount, 0);

    // 6. Profile Management
    const profRes = await request(baseUrl, 'PUT', '/api/users/stu-2024-00142', {
      yearLevel: '4th Year',
      preferences: { reminderLead: '1h', pushAlerts: true }
    });
    assert.strictEqual(profRes.status, 200);
    assert.strictEqual(profRes.data.user.yearLevel, '4th Year');
    assert.strictEqual(profRes.data.user.preferences.reminderLead, '1h');

    // 7. Activity History
    const histRes = await request(baseUrl, 'GET', '/api/history?userId=stu-2024-00142');
    assert.strictEqual(histRes.status, 200);
    assert.ok(histRes.data.stats.attendedCount >= 2);
    assert.ok(histRes.data.logs.some((l) => l.action === 'profile_updated'));
    assert.ok(histRes.data.logs.some((l) => l.action === 'cancelled'));

    // 8. Delete created event
    const delRes = await request(baseUrl, 'DELETE', `/api/events/${createdEventId}`);
    assert.strictEqual(delRes.status, 200);
    assert.strictEqual(delRes.data.deleted, true);

    // Verify JSON file persisted on disk
    assert.ok(fs.existsSync(dataFile));

    console.log('ALL CAMPUS CONNECT API TESTS PASSED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
