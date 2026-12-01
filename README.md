# State-Level Workshop on FSSM & PWMU — Participant Registration

Mobile-first participant confirmation web app for the **State-Level Workshop on Faecal Sludge and Septage Management (FSSM) and Plastic Waste Management Units (PWMU)** (**7–8 December 2026**, Courtyard by Marriott Raipur, Chhattisgarh), organised by **UNICEF Chhattisgarh**, **RSBM-G**, and **AIILSG**.

## Features
- **3-Step Mobile-First Flow**: Progress bar, smooth step transitions, large tap targets, and inline validation notifications.
- **Role-Based Conditional Fields**:
  - **District Coordinator / District Consultant**: Searchable picker for all 33 Chhattisgarh districts and 7 Dec overnight stay option.
  - **AIILSG Team**: Quick state/centre chips for out-of-state participants.
- **Duplicate Mobile Prevention**: Live check against Google Sheets (`doGet`) + server-side `LockService` guard (`doPost`) + browser `localStorage` safeguard.
- **Interactive Analog Clock Picker (IST)**: Circular hour/minute dial with AM/PM toggle for Arrival and Departure times (pre-set to 7 Dec 07:00 AM → 8 Dec 08:00 PM).
- **Built-in 2-Day Agenda & Calendar Export**: Day 1 (FSSM) & Day 2 (PWMU) schedule viewer and `.ics` calendar download.
- **Zero-Build Netlify Deploy**: Single self-contained `index.html` with inline CSS, inline JS, SVG icons, and embedded banner.

## Quick Setup
1. **Google Sheets Backend**: Copy `google-apps-script.gs` into **Extensions → Apps Script** in a new Google Sheet, run `setupSheet()`, and deploy as a **Web app** (*Execute as: Me*, *Who has access: Anyone*).
2. **Connect URL**: Paste the `/exec` Web App URL into `CONFIG.APPS_SCRIPT_URL` in `index.html`.
3. **Publish**: Drag and drop `index.html` onto [Netlify Drop](https://app.netlify.com/drop) or connect this GitHub repo to Netlify.

See [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) for detailed instructions.
