# Deployment Guide: Workshop Registration Form (Google Sheets + Netlify)

This folder contains a complete, mobile-first registration web app for the **State-Level Workshop on FSSM & PWMU (7–8 December 2026, Courtyard by Marriott Raipur)** with zero external build tools required.

## Files Created
- [index.html](index.html) — Self-contained mobile-friendly registration form (inline CSS, inline JS, embedded banner image, 2-day agenda viewer, duplicate mobile check, and smart presets).
- [google-apps-script.gs](google-apps-script.gs) — Google Sheets backend script (`doGet` duplicate check + `doPost` submission with concurrency lock and auto-summary sheet).

---

## Step 1: Set Up Google Sheet & Apps Script (2 minutes)
1. Open [Google Sheets](https://sheets.new) to create a new spreadsheet (name it e.g. `FSSM PWMU Workshop Confirmations 2026`).
2. Click **Extensions → Apps Script**.
3. Delete any default `myFunction()` code and paste the entire contents of `google-apps-script.gs`.
4. Click **Save** (`Ctrl+S`).
5. In the top toolbar, select `setupSheet` from the function dropdown and click **Run** once. Grant permissions when prompted (`Advanced → Go to ... (unsafe) → Allow`).
   - This creates the formatted **Responses** and **Summary** tabs automatically.
6. Click **Deploy → New deployment**:
   - Click the gear icon next to *Select type* → choose **Web app**.
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
   - Click **Deploy** and copy the **Web app URL** (ends with `/exec`).

---

## Step 2: Connect the Web App URL to `index.html` (30 seconds)
1. Open `index.html` in any text editor.
2. Search for `APPS_SCRIPT_URL`:
   ```js
   const CONFIG = {
     APPS_SCRIPT_URL: 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL',
   ```
3. Replace `'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL'` with your copied Web App `/exec` URL and save `index.html`.

---

## Step 3: Publish on Netlify (30 seconds)
1. Go to [Netlify Drop](https://app.netlify.com/drop) (sign in with a free Netlify account).
2. Drag and drop `index.html` (or a folder containing just `index.html`) onto the drop zone.
   - Because the banner image, CSS, icons, and JS are all embedded inside `index.html`, uploading `index.html` alone works immediately with zero broken images!
3. Netlify will give you a live `https://...netlify.app` link (you can customize the site name under *Site configuration → Change site name*).

---

## Key Features Built In
- **Duplicate Prevention by Mobile Number**: Checks live against the Google Sheet as soon as a 10-digit Indian mobile number is entered, again on submit inside `LockService`, and in browser storage—showing the prior registration details if already submitted.
- **Merged & Conditional Fields (Minimal Typing)**:
  - **Role Cards** merge category + designation (`District Coordinator`, `District Consultant`, `State SBM-G`, `AIILSG Team`, `UNICEF Team`, `Other Official`).
  - **AIILSG / Other State Support**: Selecting `AIILSG Team` or `Other State / External` shows one-tap state/centre chips (`AIILSG Mumbai`, `Delhi`, etc.) instead of forcing them through Chhattisgarh districts.
  - **Searchable District Bottom-Sheet** for all 33 Chhattisgarh districts + `State Office` + `Other State`.
  - **Conditional Travel Section**: Completely hidden when `Unable to Attend` is chosen; includes 1-tap travel presets (`Arrive 6 Dec Eve -> Leave 8 Dec Eve`, `Arrive 7 Dec Morn -> Leave 8 Dec Eve`, `Local / Raipur Resident`) and 1-tap date/time chips in IST.
- **Validation & Notifications**: Instant inline checks + floating alert notifications if mobile number is invalid, fields are missed, or departure date/time is earlier than arrival.
- **2-Day Agenda & Calendar Export**: Built-in Day 1 (FSSM) & Day 2 (PWMU) agenda viewer and `.ics` calendar download after confirmation.
