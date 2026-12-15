# Campus Connect - ADSSU: Device Transfer Handoff

This file summarizes the project state so you can continue seamlessly in a new Antigravity conversation on another device.

## Repository & Targets
- **GitHub Repository:** `https://github.com/gerter0/campus-connect-adssu` (`main`)
- **Three working implementations sharing the same features and simple UI:**
  1. **VB.NET Windows Forms (Visual Studio Community):** `vbnet-app/CampusConnectADSSU.sln`
     - Source: `vbnet-app/CampusConnectADSSU/` (`ModelsAndStore.vb`, `LoginForm.vb`, `EventFormDialog.vb`, `MainForm.vb`, `Program.vb`)
     - Tests: `vbnet-app/Tests/StoreTests.vb`
     - Persistence: Local JSON via `JavaScriptSerializer` (`campus_connect_vb.json`)
  2. **Node.js Web App (Zero external npm dependencies):** `server.js`, `lib/store.js`, `public/`
     - Run: `npm start` -> open `http://127.0.0.1:3000/`
     - Tests: `npm test` (`tests/api.test.js`)
     - Persistence: `data/campus_connect.json`
  3. **Offline Android APK:** `campus-connect-adssu.apk` (`edu.adssu.campusconnect`, `minSdkVersion: 21`, `targetSdkVersion: 34`)
     - Source: `android-app/` (`MainActivity.java` WebView + `AndroidStorageBridge`, `assets/www/local-api-shim.js`, `build-apk.ps1`)
     - Note: `build-apk.ps1` uses portable JDK 17 + Android SDK build-tools and packages `assets/` with forward slashes (`/`).

## Implemented Features
1. **Login Landing Page** — Sign In, Create Account, Quick Demo Login, and Logout.
2. **Event Listings & Scheduling** — Search, filter by category/status, view schedules; Organizers can create, edit, and delete events.
3. **Participant Registration System** — Join or cancel event seats with capacity enforcement.
4. **Attendance Recording** — Student self check-in via event code (`ADSSU-TECH26`, etc.) and Organizer roster / ID check-in (`Present`, `Late`, `Absent`).
5. **Profile Management** — Update details, interests, and notification preferences.
6. **Notification System** — Unread badges, registration/schedule alerts, and upcoming event reminders.
7. **Activity History** — Participation stats, past events summary, and filterable activity logs.

## Demo Credentials
- **Student:** `2024-00142` / `adssu123` (Mara Villanueva)
- **Student:** `2024-00218` / `adssu123` (Rafael Mendoza)
- **Organizer:** `ORG-SSC-01` / `adssu123` (ADSSU Supreme Student Council)

## How to Continue on the New Device
1. Clone or download `https://github.com/gerter0/campus-connect-adssu`.
2. Open the folder in Antigravity on the new device and prompt:
   > `Read HANDOFF.md and continue helping me with Campus Connect - ADSSU.`
