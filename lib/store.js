const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DATA_FILE = path.join(__dirname, '..', 'data', 'campus_connect.json');

function generateId(prefix) {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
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
        preferences: {
          reminderLead: '24h',
          pushAlerts: true,
          emailDigest: true,
          scheduleChangeAlerts: true
        }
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
        preferences: {
          reminderLead: '1h',
          pushAlerts: true,
          emailDigest: false,
          scheduleChangeAlerts: true
        }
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
        preferences: {
          reminderLead: '24h',
          pushAlerts: true,
          emailDigest: true,
          scheduleChangeAlerts: true
        }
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
      {
        id: 'reg-seed-1',
        eventId: 'evt-tech-summit',
        userId: 'stu-2024-00142',
        status: 'registered',
        registeredAt: addDays(-2, 10, 15),
        updatedAt: addDays(-2, 10, 15)
      },
      {
        id: 'reg-seed-2',
        eventId: 'evt-leadership-camp',
        userId: 'stu-2024-00142',
        status: 'registered',
        registeredAt: addDays(-1, 15, 20),
        updatedAt: addDays(-1, 15, 20)
      },
      {
        id: 'reg-seed-3',
        eventId: 'evt-tech-summit',
        userId: 'stu-2024-00218',
        status: 'registered',
        registeredAt: addDays(-1, 18, 0),
        updatedAt: addDays(-1, 18, 0)
      },
      {
        id: 'reg-seed-4',
        eventId: 'evt-freshmen-orientation',
        userId: 'stu-2024-00142',
        status: 'registered',
        registeredAt: addDays(-15, 9, 0),
        updatedAt: addDays(-15, 9, 0)
      }
    ],
    attendance: [
      {
        id: 'att-seed-1',
        eventId: 'evt-freshmen-orientation',
        userId: 'stu-2024-00142',
        status: 'present',
        method: 'QR/Code',
        recordedBy: 'org-ssc-01',
        recordedAt: addDays(-10, 8, 42)
      }
    ],
    notifications: [
      {
        id: 'notif-seed-1',
        userId: 'stu-2024-00142',
        eventId: 'evt-tech-summit',
        type: 'reminder',
        title: 'Event Starting Soon: ADSSU Innovation & Mobile Dev Summit',
        message: 'Check-in is open at ADSSU Main Auditorium, Bldg. A. Use code ADSSU-TECH26.',
        read: false,
        createdAt: addHours(-1)
      },
      {
        id: 'notif-seed-2',
        userId: 'stu-2024-00142',
        eventId: 'evt-leadership-camp',
        type: 'schedule_update',
        title: 'Schedule Confirmed: Student Leaders General Assembly 2026',
        message: 'Committee breakout rooms have been finalized at University Amphitheater.',
        read: false,
        createdAt: addDays(-1, 16, 0)
      },
      {
        id: 'notif-seed-3',
        userId: 'stu-2024-00142',
        eventId: 'evt-freshmen-orientation',
        type: 'attendance',
        title: 'Attendance Verified',
        message: 'You were marked Present at ADSSU Campus Orientation & Club Fair.',
        read: true,
        createdAt: addDays(-10, 9, 0)
      }
    ],
    activityLogs: [
      {
        id: 'act-seed-1',
        userId: 'stu-2024-00142',
        eventId: 'evt-freshmen-orientation',
        eventTitle: 'ADSSU Campus Orientation & Club Fair',
        action: 'attended',
        details: 'Checked in as Present via QR/Code',
        timestamp: addDays(-10, 8, 42)
      },
      {
        id: 'act-seed-2',
        userId: 'stu-2024-00142',
        eventId: 'evt-tech-summit',
        eventTitle: 'ADSSU Innovation & Mobile Dev Summit',
        action: 'joined',
        details: 'Registered for event',
        timestamp: addDays(-2, 10, 15)
      },
      {
        id: 'act-seed-3',
        userId: 'stu-2024-00142',
        eventId: 'evt-leadership-camp',
        eventTitle: 'Student Leaders General Assembly 2026',
        action: 'joined',
        details: 'Registered for event',
        timestamp: addDays(-1, 15, 20)
      }
    ]
  };
}

class CampusStore {
  constructor(dataFile = DEFAULT_DATA_FILE) {
    this.dataFile = dataFile;
    this.ensureLoaded();
  }

  ensureLoaded() {
    const dir = path.dirname(this.dataFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.dataFile)) {
      this.data = createSeedData();
      this.save();
    } else {
      const raw = fs.readFileSync(this.dataFile, 'utf8');
      this.data = JSON.parse(raw);
    }
  }

  save() {
    const tmpFile = `${this.dataFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(this.data, null, 2), 'utf8');
    fs.renameSync(tmpFile, this.dataFile);
  }

  getUsers() {
    return this.data.users;
  }

  getUserById(userId) {
    return this.data.users.find((u) => u.id === userId) || null;
  }

  authenticate(identifier, password) {
    if (!identifier || !String(identifier).trim()) {
      return { error: 'Enter your Student ID or ADSSU Email', status: 400 };
    }
    const key = String(identifier).trim().toLowerCase();
    const user = this.data.users.find(
      (u) => u.studentId.toLowerCase() === key || u.email.toLowerCase() === key
    );
    if (!user) return { error: 'Account not found', status: 404 };
    const expected = user.password || 'adssu123';
    if (String(password || '') !== expected) {
      return { error: 'Incorrect password', status: 401 };
    }
    return { user };
  }

  registerUser({ studentId, name, email, password, course, yearLevel, role = 'student' }) {
    if (!studentId || !name || !email || !password) {
      return { error: 'Student ID, Name, Email, and Password are required', status: 400 };
    }
    const sid = String(studentId).trim();
    const mail = String(email).trim();
    if (!mail.includes('@') || !mail.includes('.')) {
      return { error: 'Please enter a valid ADSSU email address', status: 400 };
    }
    if (String(password).length < 6) {
      return { error: 'Password must be at least 6 characters', status: 400 };
    }
    const exists = this.data.users.some(
      (u) => u.studentId.toLowerCase() === sid.toLowerCase() || u.email.toLowerCase() === mail.toLowerCase()
    );
    if (exists) {
      return { error: 'An account with that Student ID or Email already exists', status: 409 };
    }

    const user = {
      id: generateId('stu'),
      studentId: sid,
      role: role === 'organizer' ? 'organizer' : 'student',
      name: String(name).trim(),
      email: mail,
      password: String(password),
      phone: '',
      department: 'ADSSU',
      course: course ? String(course).trim() : 'BS Information Technology',
      yearLevel: yearLevel ? String(yearLevel).trim() : '1st Year',
      bio: '',
      interests: ['Tech', 'Academic'],
      preferences: {
        reminderLead: '24h',
        pushAlerts: true,
        emailDigest: true,
        scheduleChangeAlerts: true
      }
    };
    this.data.users.push(user);
    this.addActivityLog(user.id, null, 'Account Created', 'profile_updated', 'Registered new Campus Connect account');
    this.save();
    return { user, status: 201 };
  }

  updateUserProfile(userId, payload) {
    const user = this.getUserById(userId);
    if (!user) return { error: 'User not found', status: 404 };

    const editable = ['name', 'email', 'phone', 'department', 'course', 'yearLevel', 'bio', 'interests'];
    for (const key of editable) {
      if (payload[key] !== undefined) {
        user[key] = payload[key];
      }
    }
    if (payload.preferences && typeof payload.preferences === 'object') {
      user.preferences = { ...user.preferences, ...payload.preferences };
    }

    this.addActivityLog(user.id, null, 'Profile & Preferences', 'profile_updated', 'Updated student details and notification preferences');
    this.save();
    return { user };
  }

  listEvents({ category, status, search, userId } = {}) {
    let events = [...this.data.events];
    if (category && category !== 'All') {
      events = events.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    if (status && status !== 'all') {
      events = events.filter((e) => e.status === status);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      events = events.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.organizerName.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
      );
    }

    const statusRank = { ongoing: 0, upcoming: 1, completed: 2, cancelled: 3 };
    events.sort((a, b) => {
      const rankDiff = (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9);
      if (rankDiff !== 0) return rankDiff;
      return a.status === 'completed' || a.status === 'cancelled'
        ? new Date(b.startTime) - new Date(a.startTime)
        : new Date(a.startTime) - new Date(b.startTime);
    });

    return events.map((event) => this.enrichEvent(event, userId));
  }

  enrichEvent(event, userId) {
    const activeRegs = this.data.registrations.filter(
      (r) => r.eventId === event.id && r.status === 'registered'
    );
    const attendanceList = this.data.attendance.filter((a) => a.eventId === event.id);
    const presentCount = attendanceList.filter((a) => a.status === 'present' || a.status === 'late').length;

    const myRegistration = userId
      ? this.data.registrations.find((r) => r.eventId === event.id && r.userId === userId)
      : null;
    const myAttendance = userId
      ? this.data.attendance.find((a) => a.eventId === event.id && a.userId === userId)
      : null;

    return {
      ...event,
      registeredCount: activeRegs.length,
      attendanceCount: presentCount,
      isRegistered: Boolean(myRegistration && myRegistration.status === 'registered'),
      myRegistrationStatus: myRegistration ? myRegistration.status : null,
      myAttendanceStatus: myAttendance ? myAttendance.status : null
    };
  }

  createEvent(payload) {
    const organizer = this.getUserById(payload.organizerId) || this.data.users.find((u) => u.role === 'organizer');
    if (!payload.title || !payload.startTime || !payload.venue) {
      return { error: 'Title, venue, and start time are required', status: 400 };
    }

    const start = new Date(payload.startTime);
    const end = payload.endTime ? new Date(payload.endTime) : new Date(start.getTime() + 2 * 3600 * 1000);
    const now = new Date().toISOString();
    const codeSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();

    const newEvent = {
      id: generateId('evt'),
      title: String(payload.title).trim(),
      category: payload.category || 'Academic',
      organizerId: organizer ? organizer.id : 'org-ssc-01',
      organizerName: payload.organizerName || (organizer ? organizer.name : 'ADSSU Organizer'),
      venue: String(payload.venue).trim(),
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      capacity: Math.max(1, Number(payload.capacity) || 100),
      status: payload.status || 'upcoming',
      checkInCode: (payload.checkInCode || `ADSSU-${codeSuffix}`).toUpperCase(),
      description: String(payload.description || '').trim(),
      schedule: Array.isArray(payload.schedule) ? payload.schedule : [],
      createdAt: now,
      updatedAt: now
    };

    this.data.events.push(newEvent);
    this.addActivityLog(
      newEvent.organizerId,
      newEvent.id,
      newEvent.title,
      'organized',
      `Published new ${newEvent.category} event at ${newEvent.venue}`
    );

    // Notify students interested in this category
    this.data.users
      .filter((u) => u.role === 'student' && (!u.interests || u.interests.includes(newEvent.category)))
      .forEach((student) => {
        this.addNotification(
          student.id,
          newEvent.id,
          'new_event',
          `New ${newEvent.category} Event: ${newEvent.title}`,
          `${newEvent.organizerName} scheduled this at ${newEvent.venue}.`
        );
      });

    this.save();
    return { event: this.enrichEvent(newEvent, newEvent.organizerId), status: 201 };
  }

  updateEvent(eventId, payload) {
    const event = this.data.events.find((e) => e.id === eventId);
    if (!event) return { error: 'Event not found', status: 404 };

    const previousStart = event.startTime;
    const previousVenue = event.venue;
    const previousStatus = event.status;

    const fields = ['title', 'category', 'venue', 'startTime', 'endTime', 'capacity', 'status', 'description', 'schedule', 'checkInCode'];
    for (const f of fields) {
      if (payload[f] !== undefined) {
        event[f] = f === 'capacity' ? Math.max(1, Number(payload[f]) || event.capacity) : payload[f];
      }
    }
    event.updatedAt = new Date().toISOString();

    const scheduleChanged = previousStart !== event.startTime || previousVenue !== event.venue || previousStatus !== event.status;
    if (scheduleChanged) {
      const registrants = this.data.registrations.filter(
        (r) => r.eventId === event.id && r.status === 'registered'
      );
      for (const reg of registrants) {
        const title = event.status === 'cancelled'
          ? `Event Cancelled: ${event.title}`
          : `Schedule Update: ${event.title}`;
        const msg = event.status === 'cancelled'
          ? `This event has been cancelled by the organizer.`
          : `Updated details — Venue: ${event.venue}, Status: ${event.status}.`;
        this.addNotification(reg.userId, event.id, 'schedule_update', title, msg);
      }
    }

    this.addActivityLog(
      payload.actorId || event.organizerId,
      event.id,
      event.title,
      'updated_event',
      `Updated schedule/details (${event.status})`
    );
    this.save();
    return { event: this.enrichEvent(event, payload.actorId) };
  }

  deleteEvent(eventId) {
    const index = this.data.events.findIndex((e) => e.id === eventId);
    if (index === -1) return { error: 'Event not found', status: 404 };
    const [removed] = this.data.events.splice(index, 1);

    const registrants = this.data.registrations.filter(
      (r) => r.eventId === eventId && r.status === 'registered'
    );
    for (const reg of registrants) {
      this.addNotification(
        reg.userId,
        null,
        'schedule_update',
        `Event Removed: ${removed.title}`,
        `The organizer removed ${removed.title} from the schedule.`
      );
    }

    this.data.registrations = this.data.registrations.filter((r) => r.eventId !== eventId);
    this.data.attendance = this.data.attendance.filter((a) => a.eventId !== eventId);
    this.save();
    return { deleted: true, id: eventId };
  }

  registerForEvent(eventId, userId) {
    const event = this.data.events.find((e) => e.id === eventId);
    if (!event) return { error: 'Event not found', status: 404 };
    const user = this.getUserById(userId);
    if (!user) return { error: 'User not found', status: 404 };
    if (event.status === 'cancelled' || event.status === 'completed') {
      return { error: `Cannot join an event that is ${event.status}`, status: 400 };
    }

    const activeCount = this.data.registrations.filter(
      (r) => r.eventId === eventId && r.status === 'registered'
    ).length;

    let reg = this.data.registrations.find((r) => r.eventId === eventId && r.userId === userId);
    if (reg && reg.status === 'registered') {
      return { error: 'Already registered for this event', status: 409 };
    }
    if (activeCount >= event.capacity) {
      return { error: 'Event has reached maximum capacity', status: 400 };
    }

    const now = new Date().toISOString();
    if (reg) {
      reg.status = 'registered';
      reg.updatedAt = now;
    } else {
      reg = {
        id: generateId('reg'),
        eventId,
        userId,
        status: 'registered',
        registeredAt: now,
        updatedAt: now
      };
      this.data.registrations.push(reg);
    }

    this.addNotification(
      userId,
      eventId,
      'registration',
      `Registration Confirmed: ${event.title}`,
      `You're registered for ${event.title} at ${event.venue}.`
    );
    this.addActivityLog(userId, eventId, event.title, 'joined', `Registered for ${event.title}`);
    this.save();
    return { registration: reg, event: this.enrichEvent(event, userId) };
  }

  cancelRegistration(eventId, userId) {
    const event = this.data.events.find((e) => e.id === eventId);
    if (!event) return { error: 'Event not found', status: 404 };

    const reg = this.data.registrations.find(
      (r) => r.eventId === eventId && r.userId === userId && r.status === 'registered'
    );
    if (!reg) return { error: 'Active registration not found', status: 404 };

    reg.status = 'cancelled';
    reg.updatedAt = new Date().toISOString();

    this.addNotification(
      userId,
      eventId,
      'cancellation',
      `Registration Cancelled: ${event.title}`,
      `You cancelled your seat for ${event.title}.`
    );
    this.addActivityLog(userId, eventId, event.title, 'cancelled', `Cancelled participation in ${event.title}`);
    this.save();
    return { registration: reg, event: this.enrichEvent(event, userId) };
  }

  getEventRoster(eventId) {
    const event = this.data.events.find((e) => e.id === eventId);
    if (!event) return { error: 'Event not found', status: 404 };

    const regs = this.data.registrations.filter(
      (r) => r.eventId === eventId && r.status === 'registered'
    );

    const roster = regs.map((reg) => {
      const user = this.getUserById(reg.userId);
      const att = this.data.attendance.find((a) => a.eventId === eventId && a.userId === reg.userId);
      return {
        userId: reg.userId,
        studentId: user ? user.studentId : reg.userId,
        name: user ? user.name : 'Unknown Student',
        course: user ? user.course : '',
        yearLevel: user ? user.yearLevel : '',
        registeredAt: reg.registeredAt,
        attendanceStatus: att ? att.status : 'pending',
        method: att ? att.method : null,
        recordedAt: att ? att.recordedAt : null
      };
    });

    return { event: this.enrichEvent(event), roster };
  }

  recordAttendance(eventId, { userId, studentId, status, method = 'Manual Roster', recordedBy, checkInCode }) {
    const event = this.data.events.find((e) => e.id === eventId);
    if (!event) return { error: 'Event not found', status: 404 };
    if (event.status === 'cancelled') {
      return { error: 'Cannot record attendance for a cancelled event', status: 400 };
    }

    let targetUser = userId ? this.getUserById(userId) : null;
    if (!targetUser && studentId) {
      targetUser = this.data.users.find((u) => u.studentId.toLowerCase() === String(studentId).trim().toLowerCase());
    }
    if (!targetUser) return { error: 'Student not found in ADSSU directory', status: 404 };
    if (targetUser.role === 'organizer') {
      return { error: 'Organizer accounts cannot be marked in student attendance', status: 400 };
    }

    if (method === 'QR/Code' && checkInCode !== undefined) {
      if (String(checkInCode).trim().toUpperCase() !== event.checkInCode.toUpperCase()) {
        return { error: 'Invalid event check-in code', status: 400 };
      }
    }

    const validStatuses = ['present', 'late', 'absent', 'excused'];
    const finalStatus = validStatuses.includes(status) ? status : 'present';

    // Ensure student is registered (auto-register walk-in if organizer marks present/late)
    let reg = this.data.registrations.find((r) => r.eventId === eventId && r.userId === targetUser.id);
    const now = new Date().toISOString();
    if (!reg) {
      reg = {
        id: generateId('reg'),
        eventId,
        userId: targetUser.id,
        status: 'registered',
        registeredAt: now,
        updatedAt: now
      };
      this.data.registrations.push(reg);
    } else if (reg.status !== 'registered') {
      reg.status = 'registered';
      reg.updatedAt = now;
    }

    let att = this.data.attendance.find((a) => a.eventId === eventId && a.userId === targetUser.id);
    if (att) {
      att.status = finalStatus;
      att.method = method;
      att.recordedBy = recordedBy || event.organizerId;
      att.recordedAt = now;
    } else {
      att = {
        id: generateId('att'),
        eventId,
        userId: targetUser.id,
        status: finalStatus,
        method,
        recordedBy: recordedBy || event.organizerId,
        recordedAt: now
      };
      this.data.attendance.push(att);
    }

    this.addNotification(
      targetUser.id,
      eventId,
      'attendance',
      `Attendance Recorded: ${event.title}`,
      `Status marked as ${finalStatus.toUpperCase()} via ${method}.`
    );
    this.addActivityLog(
      targetUser.id,
      eventId,
      event.title,
      'attended',
      `Attendance marked ${finalStatus} (${method})`
    );
    this.save();
    return { attendance: att, event: this.enrichEvent(event, targetUser.id) };
  }

  getNotifications(userId) {
    const items = this.data.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const unreadCount = items.filter((n) => !n.read).length;
    return { notifications: items, unreadCount };
  }

  generateUpcomingReminders(userId) {
    const user = this.getUserById(userId);
    if (!user) return { created: 0, notifications: [] };

    const leadHours = user.preferences && user.preferences.reminderLead === '1h' ? 2 : 36;
    const now = Date.now();
    const myRegs = this.data.registrations.filter(
      (r) => r.userId === userId && r.status === 'registered'
    );

    let created = 0;
    for (const reg of myRegs) {
      const event = this.data.events.find((e) => e.id === reg.eventId);
      if (!event || event.status === 'cancelled' || event.status === 'completed') continue;

      const diffHours = (new Date(event.startTime).getTime() - now) / (1000 * 60 * 60);
      if (diffHours >= -2 && diffHours <= leadHours) {
        const alreadySent = this.data.notifications.some(
          (n) => n.userId === userId && n.eventId === event.id && n.type === 'reminder'
        );
        if (!alreadySent) {
          const whenText = diffHours <= 0 ? 'happening now' : `in ~${Math.max(1, Math.round(diffHours))}h`;
          this.addNotification(
            userId,
            event.id,
            'reminder',
            `Upcoming Reminder: ${event.title}`,
            `Starts ${whenText} at ${event.venue}. Check-in code: ${event.checkInCode}.`
          );
          created += 1;
        }
      }
    }

    if (created > 0) this.save();
    return { created, ...this.getNotifications(userId) };
  }

  markNotificationRead(notificationId, userId) {
    if (notificationId === 'all') {
      this.data.notifications
        .filter((n) => n.userId === userId)
        .forEach((n) => { n.read = true; });
      this.save();
      return this.getNotifications(userId);
    }

    const item = this.data.notifications.find((n) => n.id === notificationId && n.userId === userId);
    if (!item) return { error: 'Notification not found', status: 404 };
    item.read = true;
    this.save();
    return this.getNotifications(userId);
  }

  getActivityHistory(userId, actionFilter = 'all') {
    let logs = this.data.activityLogs
      .filter((l) => l.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (actionFilter && actionFilter !== 'all') {
      logs = logs.filter((l) => l.action === actionFilter);
    }

    const myRegs = this.data.registrations.filter((r) => r.userId === userId && r.status === 'registered');
    const myAtt = this.data.attendance.filter(
      (a) => a.userId === userId && (a.status === 'present' || a.status === 'late')
    );

    const pastParticipations = this.data.events
      .filter((e) => {
        const wasReg = this.data.registrations.some((r) => r.eventId === e.id && r.userId === userId);
        const hasAtt = this.data.attendance.some((a) => a.eventId === e.id && a.userId === userId);
        return (wasReg || hasAtt) && (e.status === 'completed' || new Date(e.endTime) < new Date());
      })
      .map((e) => {
        const att = this.data.attendance.find((a) => a.eventId === e.id && a.userId === userId);
        const reg = this.data.registrations.find((r) => r.eventId === e.id && r.userId === userId);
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
    const attendanceRate = totalJoined > 0 ? Math.round((attendedCount / totalJoined) * 100) : 0;

    return {
      stats: {
        totalJoined,
        attendedCount,
        attendanceRate,
        pastEventsCount: pastParticipations.length
      },
      pastParticipations,
      logs
    };
  }

  addNotification(userId, eventId, type, title, message) {
    this.data.notifications.push({
      id: generateId('notif'),
      userId,
      eventId,
      type,
      title,
      message,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  addActivityLog(userId, eventId, eventTitle, action, details) {
    this.data.activityLogs.push({
      id: generateId('act'),
      userId,
      eventId,
      eventTitle,
      action,
      details,
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = { CampusStore, createSeedData };
