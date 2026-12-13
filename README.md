# Campus Connect - ADSSU

A Student Event and Participation Management System for **ADSSU**, available as:
1. A **VB.NET Windows Forms Visual Studio solution** (`vbnet-app/CampusConnectADSSU.sln`)
2. A lightweight **Node.js Web App** (`server.js` + `public/`)
3. A standalone offline **Android APK** (`campus-connect-adssu.apk`)

## Features
- **Login Landing Page**: Sign In with Student ID/Email + password, Create Account, Quick Demo Login (`2024-00142` Student / `ORG-SSC-01` Organizer, password `adssu123`), and Logout.
- **Event Listings & Scheduling**: Search, filter by category/status, view detailed agendas, and create/edit/delete events (Organizer role).
- **Participant Registration System**: Students can join or cancel participation in events with capacity enforcement.
- **Attendance Recording**: Student self check-in via event code (`ADSSU-TECH26`, etc.) and Organizer roster/ID check-in (`Present`, `Late`, `Absent`).
- **Profile Management**: Update student details, event interests, and reminder preferences.
- **Notification System**: Unread counters, registration/schedule alerts, and upcoming event reminders.
- **Activity History**: Participation statistics, past events summary, and filterable activity logs.

## Run VB.NET App (Visual Studio Community)
Open `vbnet-app/CampusConnectADSSU.sln` in Visual Studio Community and press **Start** (F5).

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
Install `campus-connect-adssu.apk` on Android (Android 5.0+ / API 21+) or in MuMu Player. Source files and build script are in `android-app/`.
