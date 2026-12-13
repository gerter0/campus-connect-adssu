# Campus Connect - ADSSU

A Student Event and Participation Management System for **ADSSU**, available both as a lightweight local **Node.js Web App** and a standalone offline **Android APK** (`campus-connect-adssu.apk`).

## Features
- **Event Listings & Scheduling**: Search, filter by category/status, view detailed agendas, and create/edit/delete events (Organizer role).
- **Participant Registration System**: Students can join or cancel participation in events with capacity enforcement.
- **Attendance Recording**: Student self check-in via event code (`ADSSU-TECH26`, etc.) and Organizer roster/ID check-in (`Present`, `Late`, `Absent`).
- **Profile Management**: Update student details, event interests, and reminder preferences, plus switch between Student and Organizer accounts.
- **Notification System**: Unread counters, registration/schedule alerts, and upcoming event reminders.
- **Activity History**: Participation statistics, past events summary, and filterable activity logs.

## Run Web App (Node.js)
```bash
npm start
# Open http://127.0.0.1:3000
```

## Run Tests
```bash
npm test
```

## Android APK
Install `campus-connect-adssu.apk` directly on Android (Android 5.0+ / API 21+) or in MuMu Player. Source files and the build script are in `android-app/`.
