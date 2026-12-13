(function () {
  const STORAGE_KEY = 'campus_connect_adssu_v1';

  function genId(prefix) {
    return `${prefix}-${Math.random().toString(16).slice(2, 10)}`;
  }

  function createSeedData() {
    const now = new Date();
    const addHours = (h) => new Date(now.getTime() + h * 3600 * 1000).toISOString();
    const addDays = (d, hour = 9, minute = 0) => {
      const dt = new Date(now);
      dt.setDate(dt.getDate() + d);
      dt.setHours(hour, minute, 0, 0);
      return dt.toISOString();
    };

    return {
      users: [
        {
          id: 'stu-2024-00142',
          studentId: '2024-00142',
          role: 'student',
          name: 'Mara Villanueva',
          email: 'mara.villanueva@adssu.edu.ph',
          phone: '+63 917 482 1904',
          department: 'College of Computing & Information Sciences',
          course: 'BS Information Technology',
          yearLevel: '3rd Year',
          bio: 'Active IT student interested in mobile apps, campus hackathons, and student leadership.',
          interests: ['Tech', 'Academic', 'Leadership'],
          preferences: { reminderLead: '24h', pushAlerts: true, emailDigest: true, scheduleChangeAlerts: true }
        },
        {
          id: 'stu-2024-00218',
          studentId: '2024-00218',
          role: 'student',
          name: 'Rafael Mendoza',
          email: 'rafael.mendoza@adssu.edu.ph',
          phone: '+63 918 305 7721',
          department: 'College of Engineering & Technology',
          course: 'BS Civil Engineering',
          yearLevel: '2nd Year',
          bio: 'Varsity track athlete and campus volunteer.',
          interests: ['Sports', 'Cultural'],
          preferences: { reminderLead: '1h', pushAlerts: true, emailDigest: false, scheduleChangeAlerts: true }
        },
        {
          id: 'org-ssc-01',
          studentId: 'ORG-SSC-01',
          role: 'organizer',
          name: 'ADSSU Supreme Student Council',
          email: 'ssc@adssu.edu.ph',
          phone: '+63 917 800 2026',
          department: 'Office of Student Affairs & Services',
          course: 'Student Governance',
          yearLevel: 'Organizer',
          bio: 'Official student government body coordinating university-wide student events and leadership assemblies.',
          interests: ['Leadership', 'Cultural', 'Academic', 'Sports'],
          preferences: { reminderLead: '24h', pushAlerts: true, emailDigest: true, scheduleChangeAlerts: true }
        }
      ],
      events: [
        {
          id: 'evt-tech-summit',
          title: 'ADSSU Innovation & Mobile Dev Summit',
          category: 'Tech',
          organizerId: 'org-ssc-01',
          organizerName: 'ADSSU Supreme Student Council',
          venue: 'ADSSU Main Auditorium, Bldg. A',
          startTime: addHours(2),
          endTime: addHours(6),
          capacity: 150,
          status: 'ongoing',
          checkInCode: 'ADSSU-TECH26',
          description: 'Hands-on talks on campus digital transformation, mobile prototyping, and student innovation showcases.',
          schedule: [
            { time: '09:00 AM', activity: 'Registration & Badge Check-in' },
            { time: '09:30 AM', activity: 'Opening Keynote: Smart Campus Systems' },
            { time: '11:00 AM', activity: 'UI/UX Workshop & Live Demo' },
            { time: '01:00 PM', activity: 'Student Project Showcase & Awarding' }
          ],
          createdAt: addDays(-7, 10, 0),
          updatedAt: addHours(-1)
        },
        {
          id: 'evt-leadership-camp',
          title: 'Student Leaders General Assembly 2026',
          category: 'Leadership',
          organizerId: 'org-ssc-01',
          organizerName: 'ADSSU Supreme Student Council',
          venue: 'University Amphitheater',
          startTime: addDays(1, 13, 30),
          endTime: addDays(1, 17, 0),
          capacity: 200,
          status: 'upcoming',
          checkInCode: 'ADSSU-LEAD26',
          description: 'Semester kickoff assembly for class officers, club presidents, and student volunteers.',
          schedule: [
            { time: '01:30 PM', activity: 'Assembly Check-in & Kit Distribution' },
            { time: '02:00 PM', activity: 'Academic Calendar & Org Guidelines' },
            { time: '03:30 PM', activity: 'Committee Breakout Sessions' }
          ],
          createdAt: addDays(-5, 14, 0),
          updatedAt: addDays(-2, 11, 0)
        },
        {
          id: 'evt-intramurals',
          title: 'ADSSU Intramurals Opening & Fun Run',
          category: 'Sports',
          organizerId: 'org-ssc-01',
          organizerName: 'ADSSU Sports & Athletics Office',
          venue: 'ADSSU University Oval',
          startTime: addDays(4, 6, 0),
          endTime: addDays(4, 11, 30),
          capacity: 300,
          status: 'upcoming',
          checkInCode: 'ADSSU-RUN26',
          description: 'Annual inter-college parade, 5K campus fun run, and opening exhibition games.',
          schedule: [
            { time: '06:00 AM', activity: 'Assembly & Warm-up Stretch' },
            { time: '06:30 AM', activity: '5K Campus Fun Run Gun Start' },
            { time: '08:30 AM', activity: 'College Parade & Torch Lighting' }
          ],
          createdAt: addDays(-4, 8, 0),
          updatedAt: addDays(-4, 8, 0)
        },
        {
          id: 'evt-research-colloquium',
          title: 'Undergraduate Research Colloquium',
          category: 'Academic',
          organizerId: 'org-ssc-01',
          organizerName: 'ADSSU Research & Extension Office',
          venue: 'Innovation Hall, 3rd Floor',
          startTime: addDays(7, 9, 0),
          endTime: addDays(7, 15, 0),
          capacity: 100,
          status: 'upcoming',
          checkInCode: 'ADSSU-RES26',
          description: 'Paper and capstone poster presentations across Engineering, Education, and Computing.',
          schedule: [
            { time: '09:00 AM', activity: 'Poster Exhibit Opening' },
            { time: '10:30 AM', activity: 'Parallel Paper Presentations' },
            { time: '02:00 PM', activity: 'Best Capstone Recognition' }
          ],
          createdAt: addDays(-3, 16, 0),
          updatedAt: addDays(-3, 16, 0)
        },
        {
          id: 'evt-freshmen-orientation',
          title: 'ADSSU Campus Orientation & Club Fair',
          category: 'Cultural',
          organizerId: 'org-ssc-01',
          organizerName: 'ADSSU Supreme Student Council',
          venue: 'ADSSU Gymnasium',
          startTime: addDays(-10, 8, 30),
          endTime: addDays(-10, 16, 0),
          capacity: 400,
          status: 'completed',
          checkInCode: 'ADSSU-ORI26',
          description: 'Welcome program introducing campus services, accredited student organizations, and cultural performances.',
          schedule: [
            { time: '08:30 AM', activity: 'Welcome Remarks & Campus Tour' },
            { time: '11:00 AM', activity: 'Accredited Org Booth Hopping' },
            { time: '02:00 PM', activity: 'Cultural Night Showcase' }
          ],
          createdAt: addDays(-20, 9, 0),
          updatedAt: addDays(-10, 16, 30)
        }
      ],
      registrations: [
        { id: 'reg-seed-1', eventId: 'evt-tech-summit', userId: 'stu-2024-00142', status: 'registered', registeredAt: addDays(-2, 10, 15), updatedAt: addDays(-2, 10, 15) },
        { id: 'reg-seed-2', eventId: 'evt-leadership-camp', userId: 'stu-2024-00142', status: 'registered', registeredAt: addDays(-1, 15, 20), updatedAt: addDays(-1, 15, 20) },
        { id: 'reg-seed-3', eventId: 'evt-tech-summit', userId: 'stu-2024-00218', status: 'registered', registeredAt: addDays(-1, 18, 0), updatedAt: addDays(-1, 18, 0) },
        { id: 'reg-seed-4', eventId: 'evt-freshmen-orientation', userId: 'stu-2024-00142', status: 'registered', registeredAt: addDays(-15, 9, 0), updatedAt: addDays(-15, 9, 0) }
      ],
      attendance: [
        { id: 'att-seed-1', eventId: 'evt-freshmen-orientation', userId: 'stu-2024-00142', status: 'present', method: 'QR/Code', recordedBy: 'org-ssc-01', recordedAt: addDays(-10, 8, 42) }
      ],
      notifications: [
        { id: 'notif-seed-1', userId: 'stu-2024-00142', eventId: 'evt-tech-summit', type: 'reminder', title: 'Event Starting Soon: ADSSU Innovation & Mobile Dev Summit', message: 'Check-in is open at ADSSU Main Auditorium, Bldg. A. Use code ADSSU-TECH26.', read: false, createdAt: addHours(-1) },
        { id: 'notif-seed-2', userId: 'stu-2024-00142', eventId: 'evt-leadership-camp', type: 'schedule_update', title: 'Schedule Confirmed: Student Leaders General Assembly 2026', message: 'Committee breakout rooms have been finalized at University Amphitheater.', read: false, createdAt: addDays(-1, 16, 0) },
        { id: 'notif-seed-3', userId: 'stu-2024-00142', eventId: 'evt-freshmen-orientation', type: 'attendance', title: 'Attendance Verified', message: 'You were marked Present at ADSSU Campus Orientation & Club Fair.', read: true, createdAt: addDays(-10, 9, 0) }
      ],
      activityLogs: [
        { id: 'act-seed-1', userId: 'stu-2024-00142', eventId: 'evt-freshmen-orientation', eventTitle: 'ADSSU Campus Orientation & Club Fair', action: 'attended', details: 'Checked in as Present via QR/Code', timestamp: addDays(-10, 8, 42) },
        { id: 'act-seed-2', userId: 'stu-2024-00142', eventId: 'evt-tech-summit', eventTitle: 'ADSSU Innovation & Mobile Dev Summit', action: 'joined', details: 'Registered for event', timestamp: addDays(-2, 10, 15) },
        { id: 'act-seed-3', userId: 'stu-2024-00142', eventId: 'evt-leadership-camp', eventTitle: 'Student Leaders General Assembly 2026', action: 'joined', details: 'Registered for event', timestamp: addDays(-1, 15, 20) }
      ]
    };
  }

  function loadStore() {
    let raw = '';
    if (window.AndroidStore && typeof window.AndroidStore.loadData === 'function') {
      raw = window.AndroidStore.loadData();
    }
    if (!raw) {
      try {
        raw = localStorage.getItem(STORAGE_KEY) || '';
      } catch (e) {
        raw = '';
      }
    }
    if (!raw) {
      const seed = createSeedData();
      saveStore(seed);
      return seed;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      const seed = createSeedData();
      saveStore(seed);
      return seed;
    }
  }

  function saveStore(data) {
    const json = JSON.stringify(data);
    if (window.AndroidStore && typeof window.AndroidStore.saveData === 'function') {
      window.AndroidStore.saveData(json);
    }
    try {
      localStorage.setItem(STORAGE_KEY, json);
    } catch (e) {}
  }

  function enrichEvent(data, event, userId) {
    const activeRegs = data.registrations.filter((r) => r.eventId === event.id && r.status === 'registered');
    const attList = data.attendance.filter((a) => a.eventId === event.id);
    const presentCount = attList.filter((a) => a.status === 'present' || a.status === 'late').length;
    const myReg = userId ? data.registrations.find((r) => r.eventId === event.id && r.userId === userId) : null;
    const myAtt = userId ? data.attendance.find((a) => a.eventId === event.id && a.userId === userId) : null;
    return {
      ...event,
      registeredCount: activeRegs.length,
      attendanceCount: presentCount,
      isRegistered: Boolean(myReg && myReg.status === 'registered'),
      myRegistrationStatus: myReg ? myReg.status : null,
      myAttendanceStatus: myAtt ? myAtt.status : null
    };
  }

  function addNotif(data, userId, eventId, type, title, message) {
    data.notifications.push({
      id: genId('notif'),
      userId,
      eventId,
      type,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  function addLog(data, userId, eventId, eventTitle, action, details) {
    data.activityLogs.push({
      id: genId('act'),
      userId,
      eventId,
      eventTitle,
      action,
      details,
      timestamp: new Date().toISOString()
    });
  }

  function makeResponse(status, obj) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const originalFetch = window.fetch ? window.fetch.bind(window) : null;

  window.fetch = async function (input, options = {}) {
    const urlStr = typeof input === 'string' ? input : input.url;
    if (!urlStr.startsWith('/api/')) {
      return originalFetch ? originalFetch(input, options) : makeResponse(404, { error: 'Not found' });
    }

    const parsed = new URL(urlStr, 'http://localhost');
    const pathname = parsed.pathname;
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const data = loadStore();

    if (method === 'GET' && pathname === '/api/users') {
      return makeResponse(200, { users: data.users });
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      const key = String(body.identifier || '').trim().toLowerCase();
      if (!key) return makeResponse(400, { error: 'Enter your Student ID or ADSSU Email' });
      const user = data.users.find((u) => u.studentId.toLowerCase() === key || u.email.toLowerCase() === key);
      if (!user) return makeResponse(404, { error: 'Account not found' });
      const expected = user.password || 'adssu123';
      if (String(body.password || '') !== expected) return makeResponse(401, { error: 'Incorrect password' });
      return makeResponse(200, { user });
    }

    if (method === 'POST' && pathname === '/api/auth/register') {
      if (!body.studentId || !body.name || !body.email || !body.password) {
        return makeResponse(400, { error: 'Student ID, Name, Email, and Password are required' });
      }
      const sid = String(body.studentId).trim();
      const mail = String(body.email).trim();
      const exists = data.users.some((u) => u.studentId.toLowerCase() === sid.toLowerCase() || u.email.toLowerCase() === mail.toLowerCase());
      if (exists) return makeResponse(409, { error: 'An account with that Student ID or Email already exists' });
      const user = {
        id: genId('stu'),
        studentId: sid,
        role: body.role === 'organizer' ? 'organizer' : 'student',
        name: String(body.name).trim(),
        email: mail,
        password: String(body.password),
        phone: '',
        department: 'ADSSU',
        course: body.course ? String(body.course).trim() : 'BS Information Technology',
        yearLevel: body.yearLevel ? String(body.yearLevel).trim() : '1st Year',
        bio: '',
        interests: ['Tech', 'Academic'],
        preferences: { reminderLead: '24h', pushAlerts: true, emailDigest: true, scheduleChangeAlerts: true }
      };
      data.users.push(user);
      addLog(data, user.id, null, 'Account Created', 'profile_updated', 'Registered new Campus Connect account');
      saveStore(data);
      return makeResponse(201, { user });
    }

    const userMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
    if (userMatch && method === 'PUT') {
      const uid = decodeURIComponent(userMatch[1]);
      const user = data.users.find((u) => u.id === uid);
      if (!user) return makeResponse(404, { error: 'User not found' });
      ['name', 'email', 'phone', 'department', 'course', 'yearLevel', 'bio', 'interests'].forEach((k) => {
        if (body[k] !== undefined) user[k] = body[k];
      });
      if (body.preferences) user.preferences = { ...user.preferences, ...body.preferences };
      addLog(data, user.id, null, 'Profile & Preferences', 'profile_updated', 'Updated student details and notification preferences');
      saveStore(data);
      return makeResponse(200, { user });
    }

    if (method === 'GET' && pathname === '/api/events') {
      const category = parsed.searchParams.get('category');
      const status = parsed.searchParams.get('status');
      const search = parsed.searchParams.get('search');
      const userId = parsed.searchParams.get('userId');
      let events = [...data.events];
      if (category && category !== 'All') events = events.filter((e) => e.category.toLowerCase() === category.toLowerCase());
      if (status && status !== 'all') events = events.filter((e) => e.status === status);
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        events = events.filter((e) =>
          e.title.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organizerName.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
        );
      }
      const rank = { ongoing: 0, upcoming: 1, completed: 2, cancelled: 3 };
      events.sort((a, b) => {
        const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
        if (diff !== 0) return diff;
        return a.status === 'completed' || a.status === 'cancelled'
          ? new Date(b.startTime) - new Date(a.startTime)
          : new Date(a.startTime) - new Date(b.startTime);
      });
      return makeResponse(200, { events: events.map((e) => enrichEvent(data, e, userId)) });
    }

    if (method === 'POST' && pathname === '/api/events') {
      if (!body.title || !body.startTime || !body.venue) {
        return makeResponse(400, { error: 'Title, venue, and start time are required' });
      }
      const org = data.users.find((u) => u.id === body.organizerId) || data.users.find((u) => u.role === 'organizer');
      const now = new Date().toISOString();
      const evt = {
        id: genId('evt'),
        title: String(body.title).trim(),
        category: body.category || 'Academic',
        organizerId: org ? org.id : 'org-ssc-01',
        organizerName: org ? org.name : 'ADSSU Organizer',
        venue: String(body.venue).trim(),
        startTime: new Date(body.startTime).toISOString(),
        endTime: new Date(body.endTime || Date.now() + 7200000).toISOString(),
        capacity: Math.max(1, Number(body.capacity) || 100),
        status: body.status || 'upcoming',
        checkInCode: (body.checkInCode || `ADSSU-${Math.random().toString(16).slice(2, 6)}`).toUpperCase(),
        description: String(body.description || '').trim(),
        schedule: Array.isArray(body.schedule) ? body.schedule : [],
        createdAt: now,
        updatedAt: now
      };
      data.events.push(evt);
      addLog(data, evt.organizerId, evt.id, evt.title, 'organized', `Published new ${evt.category} event at ${evt.venue}`);
      data.users.filter((u) => u.role === 'student' && (!u.interests || u.interests.includes(evt.category))).forEach((stu) => {
        addNotif(data, stu.id, evt.id, 'new_event', `New ${evt.category} Event: ${evt.title}`, `${evt.organizerName} scheduled this at ${evt.venue}.`);
      });
      saveStore(data);
      return makeResponse(201, { event: enrichEvent(data, evt, evt.organizerId) });
    }

    const evtMatch = pathname.match(/^\/api\/events\/([^/]+)$/);
    if (evtMatch && method === 'PUT') {
      const evt = data.events.find((e) => e.id === decodeURIComponent(evtMatch[1]));
      if (!evt) return makeResponse(404, { error: 'Event not found' });
      ['title', 'category', 'venue', 'startTime', 'endTime', 'capacity', 'status', 'description', 'schedule', 'checkInCode'].forEach((f) => {
        if (body[f] !== undefined) evt[f] = f === 'capacity' ? Math.max(1, Number(body[f]) || evt.capacity) : body[f];
      });
      evt.updatedAt = new Date().toISOString();
      data.registrations.filter((r) => r.eventId === evt.id && r.status === 'registered').forEach((r) => {
        addNotif(data, r.userId, evt.id, 'schedule_update', `Schedule Update: ${evt.title}`, `Updated details — Venue: ${evt.venue}, Status: ${evt.status}.`);
      });
      addLog(data, body.actorId || evt.organizerId, evt.id, evt.title, 'updated_event', `Updated schedule/details (${evt.status})`);
      saveStore(data);
      return makeResponse(200, { event: enrichEvent(data, evt, body.actorId) });
    }

    if (evtMatch && method === 'DELETE') {
      const id = decodeURIComponent(evtMatch[1]);
      const idx = data.events.findIndex((e) => e.id === id);
      if (idx === -1) return makeResponse(404, { error: 'Event not found' });
      data.events.splice(idx, 1);
      data.registrations = data.registrations.filter((r) => r.eventId !== id);
      data.attendance = data.attendance.filter((a) => a.eventId !== id);
      saveStore(data);
      return makeResponse(200, { deleted: true, id });
    }

    const regMatch = pathname.match(/^\/api\/events\/([^/]+)\/register$/);
    if (regMatch && method === 'POST') {
      const eventId = decodeURIComponent(regMatch[1]);
      const evt = data.events.find((e) => e.id === eventId);
      if (!evt) return makeResponse(404, { error: 'Event not found' });
      const activeCount = data.registrations.filter((r) => r.eventId === eventId && r.status === 'registered').length;
      let reg = data.registrations.find((r) => r.eventId === eventId && r.userId === body.userId);
      if (reg && reg.status === 'registered') return makeResponse(409, { error: 'Already registered' });
      if (activeCount >= evt.capacity) return makeResponse(400, { error: 'Event is full' });
      const now = new Date().toISOString();
      if (reg) {
        reg.status = 'registered';
        reg.updatedAt = now;
      } else {
        reg = { id: genId('reg'), eventId, userId: body.userId, status: 'registered', registeredAt: now, updatedAt: now };
        data.registrations.push(reg);
      }
      addNotif(data, body.userId, eventId, 'registration', `Registration Confirmed: ${evt.title}`, `You're registered for ${evt.title} at ${evt.venue}.`);
      addLog(data, body.userId, eventId, evt.title, 'joined', `Registered for ${evt.title}`);
      saveStore(data);
      return makeResponse(200, { registration: reg, event: enrichEvent(data, evt, body.userId) });
    }

    const cancelMatch = pathname.match(/^\/api\/events\/([^/]+)\/cancel$/);
    if (cancelMatch && method === 'POST') {
      const eventId = decodeURIComponent(cancelMatch[1]);
      const evt = data.events.find((e) => e.id === eventId);
      if (!evt) return makeResponse(404, { error: 'Event not found' });
      const reg = data.registrations.find((r) => r.eventId === eventId && r.userId === body.userId && r.status === 'registered');
      if (!reg) return makeResponse(404, { error: 'Registration not found' });
      reg.status = 'cancelled';
      reg.updatedAt = new Date().toISOString();
      addNotif(data, body.userId, eventId, 'cancellation', `Registration Cancelled: ${evt.title}`, `You cancelled your seat for ${evt.title}.`);
      addLog(data, body.userId, eventId, evt.title, 'cancelled', `Cancelled participation in ${evt.title}`);
      saveStore(data);
      return makeResponse(200, { registration: reg, event: enrichEvent(data, evt, body.userId) });
    }

    const rosterMatch = pathname.match(/^\/api\/events\/([^/]+)\/roster$/);
    if (rosterMatch && method === 'GET') {
      const eventId = decodeURIComponent(rosterMatch[1]);
      const evt = data.events.find((e) => e.id === eventId);
      if (!evt) return makeResponse(404, { error: 'Event not found' });
      const roster = data.registrations
        .filter((r) => r.eventId === eventId && r.status === 'registered')
        .map((reg) => {
          const user = data.users.find((u) => u.id === reg.userId);
          const att = data.attendance.find((a) => a.eventId === eventId && a.userId === reg.userId);
          return {
            userId: reg.userId,
            studentId: user ? user.studentId : reg.userId,
            name: user ? user.name : 'Unknown',
            course: user ? user.course : '',
            yearLevel: user ? user.yearLevel : '',
            registeredAt: reg.registeredAt,
            attendanceStatus: att ? att.status : 'pending',
            method: att ? att.method : null,
            recordedAt: att ? att.recordedAt : null
          };
        });
      return makeResponse(200, { event: enrichEvent(data, evt), roster });
    }

    const attMatch = pathname.match(/^\/api\/events\/([^/]+)\/attendance$/);
    if (attMatch && method === 'POST') {
      const eventId = decodeURIComponent(attMatch[1]);
      const evt = data.events.find((e) => e.id === eventId);
      if (!evt) return makeResponse(404, { error: 'Event not found' });
      let target = body.userId ? data.users.find((u) => u.id === body.userId) : null;
      if (!target && body.studentId) {
        target = data.users.find((u) => u.studentId.toLowerCase() === String(body.studentId).trim().toLowerCase());
      }
      if (!target) return makeResponse(404, { error: 'Student not found in ADSSU directory' });
      if (body.method === 'QR/Code' && body.checkInCode !== undefined) {
        if (String(body.checkInCode).trim().toUpperCase() !== evt.checkInCode.toUpperCase()) {
          return makeResponse(400, { error: 'Invalid event check-in code' });
        }
      }
      const status = ['present', 'late', 'absent', 'excused'].includes(body.status) ? body.status : 'present';
      const now = new Date().toISOString();
      let reg = data.registrations.find((r) => r.eventId === eventId && r.userId === target.id);
      if (!reg) {
        reg = { id: genId('reg'), eventId, userId: target.id, status: 'registered', registeredAt: now, updatedAt: now };
        data.registrations.push(reg);
      } else {
        reg.status = 'registered';
        reg.updatedAt = now;
      }
      let att = data.attendance.find((a) => a.eventId === eventId && a.userId === target.id);
      if (att) {
        att.status = status;
        att.method = body.method || 'Manual Roster';
        att.recordedBy = body.recordedBy || evt.organizerId;
        att.recordedAt = now;
      } else {
        att = { id: genId('att'), eventId, userId: target.id, status, method: body.method || 'Manual Roster', recordedBy: body.recordedBy || evt.organizerId, recordedAt: now };
        data.attendance.push(att);
      }
      addNotif(data, target.id, eventId, 'attendance', `Attendance Recorded: ${evt.title}`, `Status marked as ${status.toUpperCase()} via ${att.method}.`);
      addLog(data, target.id, eventId, evt.title, 'attended', `Attendance marked ${status} (${att.method})`);
      saveStore(data);
      return makeResponse(200, { attendance: att, event: enrichEvent(data, evt, target.id) });
    }

    if (method === 'GET' && pathname === '/api/notifications') {
      const userId = parsed.searchParams.get('userId');
      const items = data.notifications.filter((n) => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return makeResponse(200, { notifications: items, unreadCount: items.filter((n) => !n.read).length });
    }

    if (method === 'POST' && pathname === '/api/notifications/check-reminders') {
      const userId = body.userId;
      const user = data.users.find((u) => u.id === userId);
      const leadHours = user && user.preferences && user.preferences.reminderLead === '1h' ? 2 : 36;
      const now = Date.now();
      let created = 0;
      data.registrations.filter((r) => r.userId === userId && r.status === 'registered').forEach((reg) => {
        const evt = data.events.find((e) => e.id === reg.eventId);
        if (!evt || evt.status === 'cancelled' || evt.status === 'completed') return;
        const diffH = (new Date(evt.startTime).getTime() - now) / 3600000;
        if (diffH >= -2 && diffH <= leadHours) {
          const exists = data.notifications.some((n) => n.userId === userId && n.eventId === evt.id && n.type === 'reminder');
          if (!exists) {
            addNotif(data, userId, evt.id, 'reminder', `Upcoming Reminder: ${evt.title}`, `Starts soon at ${evt.venue}. Check-in code: ${evt.checkInCode}.`);
            created += 1;
          }
        }
      });
      if (created > 0) saveStore(data);
      const items = data.notifications.filter((n) => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return makeResponse(200, { created, notifications: items, unreadCount: items.filter((n) => !n.read).length });
    }

    const notifReadMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
    if (notifReadMatch && method === 'POST') {
      const id = decodeURIComponent(notifReadMatch[1]);
      const userId = body.userId;
      if (id === 'all') {
        data.notifications.filter((n) => n.userId === userId).forEach((n) => { n.read = true; });
      } else {
        const item = data.notifications.find((n) => n.id === id && n.userId === userId);
        if (!item) return makeResponse(404, { error: 'Notification not found' });
        item.read = true;
      }
      saveStore(data);
      const items = data.notifications.filter((n) => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return makeResponse(200, { notifications: items, unreadCount: items.filter((n) => !n.read).length });
    }

    if (method === 'GET' && pathname === '/api/history') {
      const userId = parsed.searchParams.get('userId');
      const action = parsed.searchParams.get('action') || 'all';
      let logs = data.activityLogs.filter((l) => l.userId === userId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      if (action !== 'all') logs = logs.filter((l) => l.action === action);
      const myRegs = data.registrations.filter((r) => r.userId === userId && r.status === 'registered');
      const myAtt = data.attendance.filter((a) => a.userId === userId && (a.status === 'present' || a.status === 'late'));
      const pastParticipations = data.events
        .filter((e) => {
          const wasReg = data.registrations.some((r) => r.eventId === e.id && r.userId === userId);
          const hasAtt = data.attendance.some((a) => a.eventId === e.id && a.userId === userId);
          return (wasReg || hasAtt) && (e.status === 'completed' || new Date(e.endTime) < new Date());
        })
        .map((e) => {
          const att = data.attendance.find((a) => a.eventId === e.id && a.userId === userId);
          const reg = data.registrations.find((r) => r.eventId === e.id && r.userId === userId);
          return {
            eventId: e.id,
            title: e.title,
            category: e.category,
            venue: e.venue,
            startTime: e.startTime,
            registrationStatus: reg ? reg.status : 'none',
            attendanceStatus: att ? att.status : 'unrecorded'
          };
        });
      const totalJoined = myRegs.length;
      const attendedCount = myAtt.length;
      return makeResponse(200, {
        stats: {
          totalJoined,
          attendedCount,
          attendanceRate: totalJoined > 0 ? Math.round((attendedCount / totalJoined) * 100) : 0,
          pastEventsCount: pastParticipations.length
        },
        pastParticipations,
        logs
      });
    }

    return makeResponse(404, { error: 'Not found' });
  };
})();
