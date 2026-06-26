Daily Manager - MVP

Simple PWA to track daily spending, renters' rent, and installments (IndexedDB local storage).

Files added:
- index.html  - Main UI
- styles.css  - Minimal styles
- app.js      - UI logic
- db.js       - IndexedDB wrapper
- manifest.json
- service-worker.js

How to run locally:
1. Serve files with a simple HTTP server (some browsers require http for service worker):
   - Python 3: python -m http.server 8000
   - Node: npx http-server -p 8000
2. Open http://localhost:8000 in your browser.
3. Use the tabs to add expenses, renters, installments. Export/Import via Reports.

Notes & next steps:
- This MVP is single-user and stores data in the browser (IndexedDB). You can export JSON as backup.
- Later improvements: Urdu localization, reminders/notifications, server sync, authentication, reporting charts.
