const http = require('http');
const fs = require('fs');
const path = require('path');
const { CampusStore } = require('./lib/store');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function createServer(dataFile) {
  const store = new CampusStore(dataFile);

  const server = http.createServer(async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();

    try {
      // API Routes
      if (pathname.startsWith('/api/')) {
        if (method === 'GET' && pathname === '/api/health') {
          return sendJson(res, 200, { status: 'ok', app: 'Campus Connect - ADSSU' });
        }

        if (method === 'GET' && pathname === '/api/users') {
          return sendJson(res, 200, { users: store.getUsers() });
        }

        if (method === 'POST' && pathname === '/api/auth/login') {
          const body = await readJsonBody(req);
          const result = store.authenticate(body.identifier, body.password);
          return sendJson(res, result.status || 200, result);
        }

        if (method === 'POST' && pathname === '/api/auth/register') {
          const body = await readJsonBody(req);
          const result = store.registerUser(body);
          return sendJson(res, result.status || 201, result);
        }

        const userMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
        if (userMatch && method === 'GET') {
          const user = store.getUserById(decodeURIComponent(userMatch[1]));
          if (!user) return sendJson(res, 404, { error: 'User not found' });
          return sendJson(res, 200, { user });
        }

        if (userMatch && method === 'PUT') {
          const body = await readJsonBody(req);
          const result = store.updateUserProfile(decodeURIComponent(userMatch[1]), body);
          return sendJson(res, result.status || 200, result);
        }

        if (method === 'GET' && pathname === '/api/events') {
          const events = store.listEvents({
            category: parsedUrl.searchParams.get('category'),
            status: parsedUrl.searchParams.get('status'),
            search: parsedUrl.searchParams.get('search'),
            userId: parsedUrl.searchParams.get('userId')
          });
          return sendJson(res, 200, { events });
        }

        if (method === 'POST' && pathname === '/api/events') {
          const body = await readJsonBody(req);
          const result = store.createEvent(body);
          return sendJson(res, result.status || 201, result);
        }

        const eventMatch = pathname.match(/^\/api\/events\/([^/]+)$/);
        if (eventMatch && method === 'PUT') {
          const body = await readJsonBody(req);
          const result = store.updateEvent(decodeURIComponent(eventMatch[1]), body);
          return sendJson(res, result.status || 200, result);
        }

        if (eventMatch && method === 'DELETE') {
          const result = store.deleteEvent(decodeURIComponent(eventMatch[1]));
          return sendJson(res, result.status || 200, result);
        }

        const registerMatch = pathname.match(/^\/api\/events\/([^/]+)\/register$/);
        if (registerMatch && method === 'POST') {
          const body = await readJsonBody(req);
          const result = store.registerForEvent(decodeURIComponent(registerMatch[1]), body.userId);
          return sendJson(res, result.status || 200, result);
        }

        const cancelMatch = pathname.match(/^\/api\/events\/([^/]+)\/cancel$/);
        if (cancelMatch && method === 'POST') {
          const body = await readJsonBody(req);
          const result = store.cancelRegistration(decodeURIComponent(cancelMatch[1]), body.userId);
          return sendJson(res, result.status || 200, result);
        }

        const rosterMatch = pathname.match(/^\/api\/events\/([^/]+)\/roster$/);
        if (rosterMatch && method === 'GET') {
          const result = store.getEventRoster(decodeURIComponent(rosterMatch[1]));
          return sendJson(res, result.status || 200, result);
        }

        const attendanceMatch = pathname.match(/^\/api\/events\/([^/]+)\/attendance$/);
        if (attendanceMatch && method === 'POST') {
          const body = await readJsonBody(req);
          const result = store.recordAttendance(decodeURIComponent(attendanceMatch[1]), body);
          return sendJson(res, result.status || 200, result);
        }

        if (method === 'GET' && pathname === '/api/notifications') {
          const userId = parsedUrl.searchParams.get('userId');
          return sendJson(res, 200, store.getNotifications(userId));
        }

        if (method === 'POST' && pathname === '/api/notifications/check-reminders') {
          const body = await readJsonBody(req);
          return sendJson(res, 200, store.generateUpcomingReminders(body.userId));
        }

        const notifReadMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
        if (notifReadMatch && method === 'POST') {
          const body = await readJsonBody(req);
          const result = store.markNotificationRead(decodeURIComponent(notifReadMatch[1]), body.userId);
          return sendJson(res, result.status || 200, result);
        }

        if (method === 'GET' && pathname === '/api/history') {
          const userId = parsedUrl.searchParams.get('userId');
          const action = parsedUrl.searchParams.get('action') || 'all';
          return sendJson(res, 200, store.getActivityHistory(userId, action));
        }

        return sendJson(res, 404, { error: 'API endpoint not found' });
      }

      // Static file serving
      const safePath = pathname === '/' ? '/index.html' : pathname;
      const resolvedPath = path.normalize(path.join(PUBLIC_DIR, safePath));
      if (!resolvedPath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }

      if (!fs.existsSync(resolvedPath) || fs.statSync(resolvedPath).isDirectory()) {
        const indexHtml = path.join(PUBLIC_DIR, 'index.html');
        if (fs.existsSync(indexHtml)) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          return fs.createReadStream(indexHtml).pipe(res);
        }
        res.writeHead(404);
        return res.end('Not Found');
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(resolvedPath).pipe(res);
    } catch (err) {
      const status = err.message === 'Invalid JSON payload' ? 400 : 500;
      sendJson(res, status, { error: err.message || 'Internal server error' });
    }
  });

  return server;
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const server = createServer();
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Campus Connect (ADSSU) running at http://127.0.0.1:${PORT}`);
  });
}

module.exports = { createServer };
