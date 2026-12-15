const state = {
  users: [],
  currentUserId: null,
  activeTab: 'events',
  events: [],
  notifications: [],
  unreadCount: 0,
  history: null,
  filters: {
    category: 'All',
    status: 'all',
    search: '',
    historyAction: 'all'
  },
  selectedRosterEventId: null,
  rosterData: null
};

const CATEGORIES = ['All', 'Tech', 'Leadership', 'Sports', 'Academic', 'Cultural'];
const EVENT_CATEGORIES = ['Tech', 'Leadership', 'Sports', 'Academic', 'Cultural'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || state.users[0] || null;
}

function isOrganizer() {
  const user = getCurrentUser();
  return user && user.role === 'organizer';
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function showSnackbar(message) {
  const el = document.getElementById('snackbar');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(showSnackbar._timer);
  showSnackbar._timer = setTimeout(() => {
    el.classList.add('hidden');
  }, 3500);
}

function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function toLocalInputValue(iso) {
  const d = iso ? new Date(iso) : new Date(Date.now() + 3600 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function updateBadges() {
  const navBadge = document.getElementById('navAlertsBadge');
  const count = state.unreadCount || 0;
  if (count > 0) {
    navBadge.textContent = `(${count})`;
    navBadge.classList.remove('hidden');
  } else {
    navBadge.textContent = '';
    navBadge.classList.add('hidden');
  }
}

function updateHeaderAndFab() {
  const user = getCurrentUser();
  const title = document.getElementById('appPanelTitle');
  const subtitle = document.getElementById('headerSubtitle');
  const accountLabel = document.getElementById('currentAccountLabel');
  const newBtn = document.getElementById('fabCreateEvent');

  if (user) {
    const isAdmin = user.role === 'organizer';
    const roleLabel = isAdmin ? 'Admin / Organizer' : `${user.studentId} | Student`;
    if (title) {
      title.textContent = isAdmin
        ? 'Campus Connect - ADSSU (Admin Panel)'
        : 'Campus Connect - ADSSU (Student Panel)';
    }
    subtitle.textContent = isAdmin
      ? 'Organizer Event, Roster & Activity Management'
      : 'Student Event & Participation Portal';
    if (accountLabel) {
      accountLabel.textContent = `${user.name} (${roleLabel})`;
    }
  }

  if (isOrganizer()) {
    newBtn.classList.remove('hidden');
  } else {
    newBtn.classList.add('hidden');
  }
}

async function loadUsers() {
  const data = await api('/api/users');
  state.users = data.users;
  if (!state.users.some((u) => u.id === state.currentUserId) && state.users.length) {
    state.currentUserId = state.users[0].id;
  }
}

async function loadEvents() {
  const params = new URLSearchParams({
    userId: state.currentUserId,
    category: state.filters.category,
    status: state.filters.status,
    search: state.filters.search
  });
  const data = await api(`/api/events?${params.toString()}`);
  state.events = data.events;
}

async function loadNotifications() {
  const data = await api(`/api/notifications?userId=${encodeURIComponent(state.currentUserId)}`);
  state.notifications = data.notifications;
  state.unreadCount = data.unreadCount;
  updateBadges();
}

async function loadHistory() {
  const params = new URLSearchParams({
    userId: state.currentUserId,
    action: state.filters.historyAction
  });
  state.history = await api(`/api/history?${params.toString()}`);
}

async function loadRoster(eventId) {
  if (!eventId) {
    state.rosterData = null;
    return;
  }
  state.selectedRosterEventId = eventId;
  state.rosterData = await api(`/api/events/${encodeURIComponent(eventId)}/roster`);
}

async function refreshAll() {
  await Promise.all([loadEvents(), loadNotifications(), loadHistory()]);
  if (isOrganizer()) {
    const targetId = state.selectedRosterEventId && state.events.some((e) => e.id === state.selectedRosterEventId)
      ? state.selectedRosterEventId
      : (state.events[0] ? state.events[0].id : null);
    if (targetId) await loadRoster(targetId);
  }
  renderActiveTab();
}

function setActiveTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  renderActiveTab();
}

function renderActiveTab() {
  updateHeaderAndFab();
  const container = document.getElementById('mainContent');
  if (state.activeTab === 'events') renderEventsTab(container);
  else if (state.activeTab === 'attendance') renderAttendanceTab(container);
  else if (state.activeTab === 'history') renderHistoryTab(container);
  else if (state.activeTab === 'alerts') renderAlertsTab(container);
  else if (state.activeTab === 'profile') renderProfileTab(container);
}

/* ---------------- EVENTS TAB ---------------- */
function renderEventsTab(container) {
  const organizer = isOrganizer();
  const statusOptions = [
    { id: 'all', label: 'All Statuses' },
    { id: 'ongoing', label: 'Ongoing' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'completed', label: 'Completed' }
  ];

  const eventsHtml = state.events.length
    ? state.events.map((evt) => {
        let actionButtons = `<button class="btn-sm" data-view-event="${escapeHtml(evt.id)}">Details / Schedule</button>`;
        if (organizer) {
          actionButtons += `
            <button class="btn-sm" data-edit-event="${escapeHtml(evt.id)}">Edit</button>
            <button class="btn-sm btn-primary" data-open-roster="${escapeHtml(evt.id)}">Attendance</button>
          `;
        } else if (evt.status !== 'cancelled' && evt.status !== 'completed') {
          actionButtons += evt.isRegistered
            ? `<button class="btn-sm btn-danger" data-cancel-event="${escapeHtml(evt.id)}">Cancel Seat</button>`
            : `<button class="btn-sm btn-primary" data-join-event="${escapeHtml(evt.id)}">Join Event</button>`;
        }

        return `
          <div class="box">
            <div class="row-between" style="margin-bottom:6px">
              <strong>${escapeHtml(evt.title)}</strong>
              <span class="tag">${escapeHtml(evt.category)} | ${escapeHtml(evt.status)}</span>
            </div>
            <div class="meta-line">Date: ${escapeHtml(formatDateTime(evt.startTime))} - ${escapeHtml(formatDateTime(evt.endTime))}</div>
            <div class="meta-line">Venue: ${escapeHtml(evt.venue)} | Organizer: ${escapeHtml(evt.organizerName)}</div>
            <div class="meta-line">
              Capacity: ${evt.registeredCount}/${evt.capacity} joined
              ${evt.isRegistered ? ' | Status: Registered' : ''}
              ${evt.myAttendanceStatus ? ` | Attendance: ${escapeHtml(evt.myAttendanceStatus.toUpperCase())}` : ''}
            </div>
            <div class="row-gap" style="margin-top:8px">
              ${actionButtons}
            </div>
          </div>
        `;
      }).join('')
    : `<div class="box muted">No events found for the current filters.</div>`;

  container.innerHTML = `
    <div class="filters-bar">
      <input id="eventSearchInput" type="search" placeholder="Search events, venues, or organizers..." value="${escapeHtml(state.filters.search)}" />
      <select id="categoryFilter">
        ${CATEGORIES.map((cat) => `<option value="${escapeHtml(cat)}" ${state.filters.category === cat ? 'selected' : ''}>Category: ${escapeHtml(cat)}</option>`).join('')}
      </select>
      <select id="statusFilter">
        ${statusOptions.map((s) => `<option value="${escapeHtml(s.id)}" ${state.filters.status === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
      </select>
    </div>

    <div class="row-between" style="margin-bottom:10px">
      <h2 class="section-title" style="margin:0">Events (${state.events.length})</h2>
      ${organizer ? `<button class="btn-primary btn-sm" id="inlineNewEventBtn">+ Post Event</button>` : ''}
    </div>

    ${eventsHtml}
  `;

  const searchInput = document.getElementById('eventSearchInput');
  searchInput.addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    clearTimeout(searchInput._t);
    searchInput._t = setTimeout(async () => {
      await loadEvents();
      renderEventsTab(container);
      const nextInput = document.getElementById('eventSearchInput');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    }, 220);
  });

  document.getElementById('categoryFilter').addEventListener('change', async (e) => {
    state.filters.category = e.target.value;
    await loadEvents();
    renderEventsTab(container);
  });

  document.getElementById('statusFilter').addEventListener('change', async (e) => {
    state.filters.status = e.target.value;
    await loadEvents();
    renderEventsTab(container);
  });

  const inlineNewBtn = document.getElementById('inlineNewEventBtn');
  if (inlineNewBtn) {
    inlineNewBtn.addEventListener('click', () => openEventFormModal(null));
  }

  container.querySelectorAll('[data-join-event]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(btn.dataset.joinEvent)}/register`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        showSnackbar('Joined event.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  });

  container.querySelectorAll('[data-cancel-event]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(btn.dataset.cancelEvent)}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        showSnackbar('Participation cancelled.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  });

  container.querySelectorAll('[data-edit-event]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evt = state.events.find((item) => item.id === btn.dataset.editEvent);
      if (evt) openEventFormModal(evt);
    });
  });

  container.querySelectorAll('[data-open-roster]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await loadRoster(btn.dataset.openRoster);
      setActiveTab('attendance');
    });
  });

  container.querySelectorAll('[data-view-event]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evt = state.events.find((item) => item.id === btn.dataset.viewEvent);
      if (evt) openEventDetailModal(evt);
    });
  });
}

/* ---------------- ATTENDANCE TAB ---------------- */
function renderAttendanceTab(container) {
  if (isOrganizer()) {
    renderOrganizerAttendance(container);
  } else {
    renderStudentAttendance(container);
  }
}

function renderStudentAttendance(container) {
  const registeredEvents = state.events.filter((e) => e.isRegistered);

  container.innerHTML = `
    <div class="box">
      <h2 class="section-title">Quick Event Check-In</h2>
      <p class="muted" style="margin:0 0 10px">Enter the organizer's event check-in code (example: <strong>ADSSU-TECH26</strong>) to record attendance.</p>
      <form id="studentCheckInForm">
        <div class="form-grid-2">
          <div class="form-group">
            <label for="checkInEventSelect">Registered Event</label>
            <select id="checkInEventSelect">
              ${registeredEvents.length
                ? registeredEvents.map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.title)} (${escapeHtml(e.status)})</option>`).join('')
                : '<option value="">No registered events</option>'}
            </select>
          </div>
          <div class="form-group">
            <label for="checkInCodeInput">Check-In Code</label>
            <input id="checkInCodeInput" type="text" placeholder="e.g. ADSSU-TECH26" required />
          </div>
        </div>
        <button class="btn-primary" type="submit" ${registeredEvents.length ? '' : 'disabled'}>Record Attendance</button>
      </form>
    </div>

    <h2 class="section-title">My Registered Events (${registeredEvents.length})</h2>
    ${registeredEvents.length
      ? registeredEvents.map((e) => `
        <div class="box">
          <div class="row-between">
            <strong>${escapeHtml(e.title)}</strong>
            <span class="tag">${e.myAttendanceStatus ? `ATTENDED: ${escapeHtml(e.myAttendanceStatus)}` : 'NOT CHECKED IN'}</span>
          </div>
          <div class="meta-line">Date: ${escapeHtml(formatDateTime(e.startTime))} | Venue: ${escapeHtml(e.venue)}</div>
          <div class="row-gap" style="margin-top:6px">
            <button class="btn-sm" data-detail-id="${escapeHtml(e.id)}">View Schedule</button>
            ${e.status !== 'completed' ? `<button class="btn-sm btn-danger" data-cancel-reg="${escapeHtml(e.id)}">Cancel Seat</button>` : ''}
          </div>
        </div>
      `).join('')
      : '<div class="box muted">You have not joined any events yet.</div>'}
  `;

  document.getElementById('studentCheckInForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const eventId = document.getElementById('checkInEventSelect').value;
    const code = document.getElementById('checkInCodeInput').value.trim();
    if (!eventId) return;
    try {
      await api(`/api/events/${encodeURIComponent(eventId)}/attendance`, {
        method: 'POST',
        body: JSON.stringify({
          userId: state.currentUserId,
          status: 'present',
          method: 'QR/Code',
          checkInCode: code
        })
      });
      showSnackbar('Attendance recorded as Present.');
      await refreshAll();
    } catch (err) {
      showSnackbar(err.message);
    }
  });

  container.querySelectorAll('[data-cancel-reg]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(btn.dataset.cancelReg)}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        showSnackbar('Registration cancelled.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  });

  container.querySelectorAll('[data-detail-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const evt = state.events.find((item) => item.id === btn.dataset.detailId);
      if (evt) openEventDetailModal(evt);
    });
  });
}

function renderOrganizerAttendance(container) {
  const rosterData = state.rosterData;
  const roster = rosterData ? rosterData.roster : [];
  const selectedEvent = rosterData ? rosterData.event : null;
  const presentCount = roster.filter((r) => r.attendanceStatus === 'present' || r.attendanceStatus === 'late').length;

  container.innerHTML = `
    <div class="box">
      <div class="form-group">
        <label for="orgRosterEventSelect">Select Event</label>
        <select id="orgRosterEventSelect">
          ${state.events.map((e) => `<option value="${escapeHtml(e.id)}" ${e.id === state.selectedRosterEventId ? 'selected' : ''}>${escapeHtml(e.title)} (${e.registeredCount} registered)</option>`).join('')}
        </select>
      </div>
      ${selectedEvent ? `<div class="meta-line">Check-In Code: <strong>${escapeHtml(selectedEvent.checkInCode)}</strong> | Venue: ${escapeHtml(selectedEvent.venue)}</div>` : ''}
      <form id="quickWalkInForm" class="row-gap" style="margin-top:8px">
        <input id="walkInStudentId" type="text" placeholder="ADSSU Student ID (e.g. 2024-00142)" style="flex:1;width:auto" required />
        <button class="btn-primary" type="submit">Check In Student</button>
      </form>
    </div>

    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-value">${roster.length}</div>
        <div class="muted">Registered</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${presentCount}</div>
        <div class="muted">Present / Late</div>
      </div>
    </div>

    <div class="box">
      <h2 class="section-title">Participant Roster</h2>
      ${roster.length
        ? `
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>ID</th>
                <th>Status</th>
                <th>Mark Attendance</th>
              </tr>
            </thead>
            <tbody>
              ${roster.map((r) => `
                <tr>
                  <td>${escapeHtml(r.name)}<br><span class="muted">${escapeHtml(r.course || '')}</span></td>
                  <td>${escapeHtml(r.studentId)}</td>
                  <td><span class="tag">${escapeHtml(r.attendanceStatus)}</span></td>
                  <td>
                    <div class="row-gap">
                      <button class="btn-sm ${r.attendanceStatus === 'present' ? 'active' : ''}" data-mark="${escapeHtml(r.userId)}" data-val="present">Present</button>
                      <button class="btn-sm ${r.attendanceStatus === 'late' ? 'active' : ''}" data-mark="${escapeHtml(r.userId)}" data-val="late">Late</button>
                      <button class="btn-sm ${r.attendanceStatus === 'absent' ? 'active' : ''}" data-mark="${escapeHtml(r.userId)}" data-val="absent">Absent</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `
        : '<div class="muted">No registered participants for this event yet.</div>'}
    </div>
  `;

  document.getElementById('orgRosterEventSelect').addEventListener('change', async (e) => {
    await loadRoster(e.target.value);
    renderOrganizerAttendance(container);
  });

  document.getElementById('quickWalkInForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentId = document.getElementById('walkInStudentId').value.trim();
    if (!state.selectedRosterEventId || !studentId) return;
    try {
      await api(`/api/events/${encodeURIComponent(state.selectedRosterEventId)}/attendance`, {
        method: 'POST',
        body: JSON.stringify({
          studentId,
          status: 'present',
          method: 'Organizer Scan',
          recordedBy: state.currentUserId
        })
      });
      showSnackbar(`Checked in ${studentId} as Present.`);
      await refreshAll();
    } catch (err) {
      showSnackbar(err.message);
    }
  });

  container.querySelectorAll('[data-mark]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(state.selectedRosterEventId)}/attendance`, {
          method: 'POST',
          body: JSON.stringify({
            userId: btn.dataset.mark,
            status: btn.dataset.val,
            method: 'Manual Roster',
            recordedBy: state.currentUserId
          })
        });
        showSnackbar(`Attendance marked ${btn.dataset.val}.`);
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  });
}

/* ---------------- HISTORY TAB ---------------- */
function renderHistoryTab(container) {
  const h = state.history || { stats: { totalJoined: 0, attendedCount: 0, attendanceRate: 0, pastEventsCount: 0 }, pastParticipations: [], logs: [] };
  const actions = [
    { id: 'all', label: 'All Actions' },
    { id: 'joined', label: 'Joined' },
    { id: 'attended', label: 'Attended' },
    { id: 'cancelled', label: 'Cancelled' },
    { id: 'organized', label: 'Organized' }
  ];

  const organizer = isOrganizer();
  const events = state.events || [];
  const totalEvents = events.length;
  const totalRegistrations = events.reduce((sum, e) => sum + (e.registeredCount || 0), 0);
  const activeEvents = events.filter((e) => e.status === 'upcoming' || e.status === 'ongoing').length;
  const completedEvents = events.filter((e) => e.status === 'completed').length;

  const statsHtml = organizer
    ? `
      <div class="stat-box">
        <div class="stat-value">${totalEvents}</div>
        <div class="muted">Events Created</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${totalRegistrations}</div>
        <div class="muted">Total Registrations</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${activeEvents}</div>
        <div class="muted">Upcoming / Ongoing</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${completedEvents}</div>
        <div class="muted">Completed Events</div>
      </div>
    `
    : `
      <div class="stat-box">
        <div class="stat-value">${h.stats.totalJoined}</div>
        <div class="muted">Active Registrations</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${h.stats.attendedCount}</div>
        <div class="muted">Events Attended</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${h.stats.attendanceRate}%</div>
        <div class="muted">Attendance Rate</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${h.stats.pastEventsCount}</div>
        <div class="muted">Past Events</div>
      </div>
    `;

  const summaryBoxHtml = organizer
    ? `
      <div class="box">
        <h2 class="section-title">Managed Events Summary</h2>
        ${events.length
          ? `
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Registrations</th>
                </tr>
              </thead>
              <tbody>
                ${events.map((evt) => `
                  <tr>
                    <td>${escapeHtml(evt.title)}</td>
                    <td>${escapeHtml(formatDateTime(evt.startTime))}</td>
                    <td><span class="tag">${escapeHtml(evt.status)}</span></td>
                    <td>${evt.registeredCount}/${evt.capacity}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `
          : '<div class="muted">No events created yet.</div>'}
      </div>
    `
    : `
      <div class="box">
        <h2 class="section-title">Past Events</h2>
        ${h.pastParticipations.length
          ? `
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                ${h.pastParticipations.map((p) => `
                  <tr>
                    <td>${escapeHtml(p.title)}</td>
                    <td>${escapeHtml(formatDateTime(p.startTime))}</td>
                    <td>${escapeHtml(p.venue)}</td>
                    <td><span class="tag">${escapeHtml(p.attendanceStatus)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `
          : '<div class="muted">No past events recorded yet.</div>'}
      </div>
    `;

  container.innerHTML = `
    <div class="stats-row">
      ${statsHtml}
    </div>

    ${summaryBoxHtml}

    <div class="box">
      <div class="row-between" style="margin-bottom:8px">
        <h2 class="section-title" style="margin:0">Activity Log</h2>
        <select id="historyFilterSelect" style="width:auto">
          ${actions.map((a) => `<option value="${escapeHtml(a.id)}" ${state.filters.historyAction === a.id ? 'selected' : ''}>${escapeHtml(a.label)}</option>`).join('')}
        </select>
      </div>
      ${h.logs.length
        ? `
          <table>
            <thead>
              <tr>
                <th>Event / Item</th>
                <th>Action</th>
                <th>Details</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              ${h.logs.map((log) => `
                <tr>
                  <td>${escapeHtml(log.eventTitle)}</td>
                  <td><span class="tag">${escapeHtml(log.action)}</span></td>
                  <td>${escapeHtml(log.details)}</td>
                  <td>${escapeHtml(formatDateTime(log.timestamp))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `
        : '<div class="muted">No logs match this filter.</div>'}
    </div>
  `;

  document.getElementById('historyFilterSelect').addEventListener('change', async (e) => {
    state.filters.historyAction = e.target.value;
    await loadHistory();
    renderHistoryTab(container);
  });
}

/* ---------------- ALERTS TAB ---------------- */
function renderAlertsTab(container) {
  container.innerHTML = `
    <div class="box row-between">
      <div>
        <strong>Notifications &amp; Reminders</strong>
        <div class="muted">${state.unreadCount} unread</div>
      </div>
      <div class="row-gap">
        <button id="checkRemindersBtn" class="btn-sm">Sync Reminders</button>
        <button id="markAllReadBtn" class="btn-sm">Mark All Read</button>
      </div>
    </div>

    ${state.notifications.length
      ? state.notifications.map((n) => `
        <div class="box ${n.read ? '' : 'unread'}" data-notif-id="${escapeHtml(n.id)}" style="cursor:pointer">
          <div class="row-between" style="margin-bottom:4px">
            <strong>${escapeHtml(n.title)}</strong>
            <span class="tag">${n.read ? 'Read' : 'Unread'}</span>
          </div>
          <div class="meta-line">${escapeHtml(n.message)}</div>
          <div class="muted">${escapeHtml(formatDateTime(n.createdAt))}</div>
        </div>
      `).join('')
      : '<div class="box muted">No notifications yet.</div>'}
  `;

  document.getElementById('checkRemindersBtn').addEventListener('click', async () => {
    try {
      const res = await api('/api/notifications/check-reminders', {
        method: 'POST',
        body: JSON.stringify({ userId: state.currentUserId })
      });
      state.notifications = res.notifications;
      state.unreadCount = res.unreadCount;
      updateBadges();
      renderAlertsTab(container);
      showSnackbar(res.created > 0 ? `${res.created} reminder(s) created.` : 'Reminders are up to date.');
    } catch (err) {
      showSnackbar(err.message);
    }
  });

  document.getElementById('markAllReadBtn').addEventListener('click', async () => {
    try {
      const res = await api('/api/notifications/all/read', {
        method: 'POST',
        body: JSON.stringify({ userId: state.currentUserId })
      });
      state.notifications = res.notifications;
      state.unreadCount = res.unreadCount;
      updateBadges();
      renderAlertsTab(container);
      showSnackbar('All notifications marked read.');
    } catch (err) {
      showSnackbar(err.message);
    }
  });

  container.querySelectorAll('[data-notif-id]').forEach((card) => {
    card.addEventListener('click', async () => {
      try {
        const res = await api(`/api/notifications/${encodeURIComponent(card.dataset.notifId)}/read`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        state.notifications = res.notifications;
        state.unreadCount = res.unreadCount;
        updateBadges();
        renderAlertsTab(container);
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  });
}

/* ---------------- PROFILE TAB ---------------- */
function renderProfileTab(container) {
  const user = getCurrentUser();
  if (!user) return;
  const prefs = user.preferences || {};
  const interests = user.interests || [];

  container.innerHTML = `
    <form id="profileForm" class="box">
      <h2 class="section-title">Profile Management (${escapeHtml(user.studentId)} | ${escapeHtml(user.role)})</h2>

      <div class="form-grid-2">
        <div class="form-group">
          <label for="profName">Full Name</label>
          <input id="profName" type="text" value="${escapeHtml(user.name)}" required />
        </div>
        <div class="form-group">
          <label for="profEmail">ADSSU Email</label>
          <input id="profEmail" type="email" value="${escapeHtml(user.email)}" required />
        </div>
      </div>

      <div class="form-grid-2">
        <div class="form-group">
          <label for="profPhone">Mobile Number</label>
          <input id="profPhone" type="text" value="${escapeHtml(user.phone || '')}" />
        </div>
        <div class="form-group">
          <label for="profDept">College / Department</label>
          <input id="profDept" type="text" value="${escapeHtml(user.department || '')}" />
        </div>
      </div>

      <div class="form-grid-2">
        <div class="form-group">
          <label for="profCourse">Program / Course</label>
          <input id="profCourse" type="text" value="${escapeHtml(user.course || '')}" />
        </div>
        <div class="form-group">
          <label for="profYear">Year Level</label>
          <input id="profYear" type="text" value="${escapeHtml(user.yearLevel || '')}" />
        </div>
      </div>

      <div class="form-group">
        <label for="profBio">Bio</label>
        <textarea id="profBio" rows="2">${escapeHtml(user.bio || '')}</textarea>
      </div>

      <div class="form-group">
        <label>Event Interests</label>
        <div class="row-gap">
          ${EVENT_CATEGORIES.map((cat) => `
            <label style="font-weight:normal;display:flex;align-items:center;gap:4px">
              <input type="checkbox" class="interest-cb" value="${escapeHtml(cat)}" ${interests.includes(cat) ? 'checked' : ''} style="width:auto" />
              ${escapeHtml(cat)}
            </label>
          `).join('')}
        </div>
      </div>

      <h3 class="section-title" style="margin-top:14px">Notification Preferences</h3>
      <div class="form-group">
        <label for="prefLead">Reminder Lead Time</label>
        <select id="prefLead">
          <option value="24h" ${prefs.reminderLead === '24h' ? 'selected' : ''}>24 Hours Before Event</option>
          <option value="1h" ${prefs.reminderLead === '1h' ? 'selected' : ''}>1 Hour Before Event</option>
        </select>
      </div>
      <label class="checkbox-row">
        <span>In-App Reminders</span>
        <input id="prefPush" type="checkbox" ${prefs.pushAlerts ? 'checked' : ''} />
      </label>
      <label class="checkbox-row">
        <span>Schedule Change Alerts</span>
        <input id="prefSchedule" type="checkbox" ${prefs.scheduleChangeAlerts ? 'checked' : ''} />
      </label>
      <label class="checkbox-row">
        <span>Weekly Event Digest</span>
        <input id="prefEmail" type="checkbox" ${prefs.emailDigest ? 'checked' : ''} />
      </label>

      <div style="margin-top:12px">
        <button class="btn-primary" type="submit">Save Profile &amp; Preferences</button>
      </div>
    </form>
  `;

  document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedInterests = Array.from(container.querySelectorAll('.interest-cb:checked')).map((cb) => cb.value);
    try {
      const res = await api(`/api/users/${encodeURIComponent(user.id)}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: document.getElementById('profName').value.trim(),
          email: document.getElementById('profEmail').value.trim(),
          phone: document.getElementById('profPhone').value.trim(),
          department: document.getElementById('profDept').value.trim(),
          course: document.getElementById('profCourse').value.trim(),
          yearLevel: document.getElementById('profYear').value.trim(),
          bio: document.getElementById('profBio').value.trim(),
          interests: selectedInterests,
          preferences: {
            reminderLead: document.getElementById('prefLead').value,
            pushAlerts: document.getElementById('prefPush').checked,
            scheduleChangeAlerts: document.getElementById('prefSchedule').checked,
            emailDigest: document.getElementById('prefEmail').checked
          }
        })
      });
      const idx = state.users.findIndex((u) => u.id === res.user.id);
      if (idx !== -1) state.users[idx] = res.user;
      await loadUsers();
      await refreshAll();
      showSnackbar('Profile saved.');
    } catch (err) {
      showSnackbar(err.message);
    }
  });
}

/* ---------------- MODALS ---------------- */
function closeModal() {
  document.getElementById('modalBackdrop').classList.add('hidden');
  document.getElementById('modalSheet').innerHTML = '';
}

function openEventDetailModal(evt) {
  const organizer = isOrganizer();
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('modalSheet');
  const scheduleHtml = (evt.schedule || []).length
    ? `
      <table>
        <thead><tr><th>Time</th><th>Activity</th></tr></thead>
        <tbody>
          ${evt.schedule.map((s) => `<tr><td>${escapeHtml(s.time)}</td><td>${escapeHtml(s.activity)}</td></tr>`).join('')}
        </tbody>
      </table>
    `
    : '<div class="muted">No detailed schedule posted.</div>';

  sheet.innerHTML = `
    <div class="row-between" style="margin-bottom:8px">
      <h2 style="margin:0;font-size:18px">${escapeHtml(evt.title)}</h2>
      <span class="tag">${escapeHtml(evt.category)} | ${escapeHtml(evt.status)}</span>
    </div>
    <div class="meta-line">Date: ${escapeHtml(formatDateTime(evt.startTime))} - ${escapeHtml(formatDateTime(evt.endTime))}</div>
    <div class="meta-line">Venue: ${escapeHtml(evt.venue)}</div>
    <div class="meta-line">Organizer: ${escapeHtml(evt.organizerName)}</div>
    <div class="meta-line">Registered: ${evt.registeredCount} / ${evt.capacity}</div>
    ${(organizer || evt.isRegistered) ? `<div class="meta-line">Check-In Code: <strong>${escapeHtml(evt.checkInCode)}</strong></div>` : ''}
    <p>${escapeHtml(evt.description || 'No description provided.')}</p>
    <h3 class="section-title">Event Schedule</h3>
    ${scheduleHtml}
    <div class="row-gap" style="margin-top:12px">
      ${organizer
        ? `
          <button class="btn-sm" id="modalEditBtn">Edit</button>
          <button class="btn-primary btn-sm" id="modalRosterBtn">Attendance</button>
          <button class="btn-danger btn-sm" id="modalDeleteBtn">Delete</button>
        `
        : evt.status === 'cancelled' || evt.status === 'completed'
          ? ''
          : evt.isRegistered
            ? `<button class="btn-danger btn-sm" id="modalCancelJoinBtn">Cancel Participation</button>`
            : `<button class="btn-primary btn-sm" id="modalJoinBtn">Join Event</button>`}
      <button class="btn-sm" id="modalCloseBtn">Close</button>
    </div>
  `;

  backdrop.classList.remove('hidden');
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);

  const joinBtn = document.getElementById('modalJoinBtn');
  if (joinBtn) {
    joinBtn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(evt.id)}/register`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        closeModal();
        showSnackbar('Joined event.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  }

  const cancelJoinBtn = document.getElementById('modalCancelJoinBtn');
  if (cancelJoinBtn) {
    cancelJoinBtn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(evt.id)}/cancel`, {
          method: 'POST',
          body: JSON.stringify({ userId: state.currentUserId })
        });
        closeModal();
        showSnackbar('Participation cancelled.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  }

  const editBtn = document.getElementById('modalEditBtn');
  if (editBtn) editBtn.addEventListener('click', () => openEventFormModal(evt));

  const rosterBtn = document.getElementById('modalRosterBtn');
  if (rosterBtn) {
    rosterBtn.addEventListener('click', async () => {
      closeModal();
      await loadRoster(evt.id);
      setActiveTab('attendance');
    });
  }

  const deleteBtn = document.getElementById('modalDeleteBtn');
  if (deleteBtn) {
    deleteBtn.addEventListener('click', async () => {
      try {
        await api(`/api/events/${encodeURIComponent(evt.id)}`, { method: 'DELETE' });
        closeModal();
        showSnackbar('Event deleted.');
        await refreshAll();
      } catch (err) {
        showSnackbar(err.message);
      }
    });
  }
}

function openEventFormModal(existingEvent) {
  const isEdit = Boolean(existingEvent);
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('modalSheet');
  const scheduleRows = isEdit && existingEvent.schedule && existingEvent.schedule.length
    ? existingEvent.schedule
    : [{ time: '09:00 AM', activity: 'Registration & Opening' }];

  const renderAgendaInput = (item) => `
    <div class="form-grid-2 agenda-edit-row" style="margin-bottom:6px">
      <input type="text" class="agenda-time-in" placeholder="09:00 AM" value="${escapeHtml(item.time)}" />
      <input type="text" class="agenda-act-in" placeholder="Activity" value="${escapeHtml(item.activity)}" />
    </div>
  `;

  sheet.innerHTML = `
    <h2 class="section-title">${isEdit ? 'Edit Event' : 'New Event'}</h2>
    <form id="eventForm">
      <div class="form-group">
        <label for="evtTitle">Title</label>
        <input id="evtTitle" type="text" required value="${isEdit ? escapeHtml(existingEvent.title) : ''}" />
      </div>
      <div class="form-grid-2">
        <div class="form-group">
          <label for="evtCategory">Category</label>
          <select id="evtCategory">
            ${EVENT_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${isEdit && existingEvent.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label for="evtStatus">Status</label>
          <select id="evtStatus">
            ${['upcoming', 'ongoing', 'completed', 'cancelled'].map((s) => `<option value="${s}" ${isEdit && existingEvent.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label for="evtVenue">Venue</label>
        <input id="evtVenue" type="text" required value="${isEdit ? escapeHtml(existingEvent.venue) : ''}" />
      </div>
      <div class="form-grid-2">
        <div class="form-group">
          <label for="evtStart">Start</label>
          <input id="evtStart" type="datetime-local" required value="${toLocalInputValue(isEdit ? existingEvent.startTime : null)}" />
        </div>
        <div class="form-group">
          <label for="evtEnd">End</label>
          <input id="evtEnd" type="datetime-local" required value="${toLocalInputValue(isEdit ? existingEvent.endTime : new Date(Date.now() + 3 * 3600 * 1000).toISOString())}" />
        </div>
      </div>
      <div class="form-grid-2">
        <div class="form-group">
          <label for="evtCapacity">Capacity</label>
          <input id="evtCapacity" type="number" min="1" value="${isEdit ? existingEvent.capacity : 100}" />
        </div>
        <div class="form-group">
          <label for="evtCode">Check-In Code</label>
          <input id="evtCode" type="text" value="${isEdit ? escapeHtml(existingEvent.checkInCode) : ''}" placeholder="Auto if blank" />
        </div>
      </div>
      <div class="form-group">
        <label for="evtDesc">Description</label>
        <textarea id="evtDesc" rows="2">${isEdit ? escapeHtml(existingEvent.description) : ''}</textarea>
      </div>
      <div class="form-group">
        <div class="row-between" style="margin-bottom:4px">
          <label style="margin:0">Schedule</label>
          <button type="button" id="addAgendaRowBtn" class="btn-sm">+ Add Slot</button>
        </div>
        <div id="agendaRowsWrap">${scheduleRows.map(renderAgendaInput).join('')}</div>
      </div>
      <div class="row-gap">
        <button class="btn-primary" type="submit">${isEdit ? 'Save' : 'Publish'}</button>
        <button type="button" id="cancelEventFormBtn">Cancel</button>
      </div>
    </form>
  `;

  backdrop.classList.remove('hidden');
  document.getElementById('cancelEventFormBtn').addEventListener('click', closeModal);
  document.getElementById('addAgendaRowBtn').addEventListener('click', () => {
    document.getElementById('agendaRowsWrap').insertAdjacentHTML('beforeend', renderAgendaInput({ time: '', activity: '' }));
  });

  document.getElementById('eventForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const agenda = Array.from(document.querySelectorAll('.agenda-edit-row'))
      .map((row) => ({
        time: row.querySelector('.agenda-time-in').value.trim(),
        activity: row.querySelector('.agenda-act-in').value.trim()
      }))
      .filter((item) => item.time || item.activity);

    const payload = {
      title: document.getElementById('evtTitle').value.trim(),
      category: document.getElementById('evtCategory').value,
      status: document.getElementById('evtStatus').value,
      venue: document.getElementById('evtVenue').value.trim(),
      startTime: new Date(document.getElementById('evtStart').value).toISOString(),
      endTime: new Date(document.getElementById('evtEnd').value).toISOString(),
      capacity: Number(document.getElementById('evtCapacity').value) || 100,
      checkInCode: document.getElementById('evtCode').value.trim() || undefined,
      description: document.getElementById('evtDesc').value.trim(),
      schedule: agenda,
      organizerId: state.currentUserId,
      actorId: state.currentUserId
    };

    try {
      if (isEdit) {
        await api(`/api/events/${encodeURIComponent(existingEvent.id)}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        showSnackbar('Event updated.');
      } else {
        await api('/api/events', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showSnackbar('Event published.');
      }
      closeModal();
      await refreshAll();
    } catch (err) {
      showSnackbar(err.message);
    }
  });
}

/* ---------------- AUTH & INIT ---------------- */
function setAuthTab(mode) {
  const isLogin = mode === 'login';
  document.getElementById('authTabSignIn').classList.toggle('active', isLogin);
  document.getElementById('authTabRegister').classList.toggle('active', !isLogin);
  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);
  document.getElementById('loginError').classList.add('hidden');
}

function showLoginError(msg) {
  const errBox = document.getElementById('loginError');
  errBox.textContent = msg;
  errBox.classList.remove('hidden');
}

function showAuthView() {
  state.currentUserId = null;
  try { sessionStorage.removeItem('adssu_user_id'); } catch (e) {}
  document.getElementById('appContainer').classList.add('hidden');
  document.getElementById('loginLanding').classList.remove('hidden');
}

async function enterApp(userId) {
  state.currentUserId = userId;
  try { sessionStorage.setItem('adssu_user_id', userId); } catch (e) {}
  await loadUsers();
  document.getElementById('loginLanding').classList.add('hidden');
  document.getElementById('appContainer').classList.remove('hidden');
  setActiveTab('events');
  await refreshAll();
}

let authPortal = 'student';

function setAuthPortal(portal) {
  authPortal = portal === 'admin' ? 'admin' : 'student';
  const studentBtn = document.getElementById('portalStudentBtn');
  const adminBtn = document.getElementById('portalAdminBtn');
  const idLabel = document.getElementById('loginIdentifierLabel');
  const idInput = document.getElementById('loginIdentifier');

  studentBtn.classList.toggle('active', authPortal === 'student');
  adminBtn.classList.toggle('active', authPortal === 'admin');
  document.getElementById('loginError').classList.add('hidden');

  if (authPortal === 'admin') {
    idLabel.textContent = 'Organizer ID or ADSSU Email';
    idInput.placeholder = 'e.g. ORG-SSC-01';
  } else {
    idLabel.textContent = 'Student ID or ADSSU Email';
    idInput.placeholder = 'e.g. 2024-00142 or name@adssu.edu.ph';
  }
}

async function performLogin(identifier, password) {
  try {
    document.getElementById('loginError').classList.add('hidden');
    const res = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password })
    });
    if (authPortal === 'admin' && res.user.role !== 'organizer') {
      showLoginError('Please use the Student Portal to sign in with a student account.');
      return;
    }
    if (authPortal === 'student' && res.user.role === 'organizer') {
      showLoginError('Please use the Admin / Organizer Panel to sign in with an organizer account.');
      return;
    }
    await enterApp(res.user.id);
  } catch (err) {
    showLoginError(err.message);
  }
}

async function init() {
  document.getElementById('portalStudentBtn').addEventListener('click', () => setAuthPortal('student'));
  document.getElementById('portalAdminBtn').addEventListener('click', () => setAuthPortal('admin'));

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await performLogin(
      document.getElementById('loginIdentifier').value.trim(),
      document.getElementById('loginPassword').value
    );
  });

  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      document.getElementById('loginError').classList.add('hidden');
      const res = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          studentId: document.getElementById('regStudentId').value.trim(),
          name: document.getElementById('regName').value.trim(),
          email: document.getElementById('regEmail').value.trim(),
          course: document.getElementById('regCourse').value.trim(),
          yearLevel: document.getElementById('regYear').value.trim(),
          password: document.getElementById('regPassword').value
        })
      });
      await enterApp(res.user.id);
    } catch (err) {
      showLoginError(err.message);
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', showAuthView);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  });

  document.getElementById('fabCreateEvent').addEventListener('click', () => openEventFormModal(null));
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });

  await loadUsers();
  let savedId = null;
  try { savedId = sessionStorage.getItem('adssu_user_id'); } catch (e) {}
  if (savedId && state.users.some((u) => u.id === savedId)) {
    await enterApp(savedId);
  } else {
    showAuthView();
  }
}

init().catch((err) => {
  console.error(err);
  showSnackbar('Failed to load Campus Connect.');
});
