/**
 * Google Apps Script Backend for:
 * State-Level Workshop on FSSM and PWMU (7–8 December 2026, Raipur)
 *
 * SETUP:
 * 1. Open a new Google Sheet (https://sheets.new).
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any existing code and paste this entire file.
 * 4. Save (Ctrl+S), select "setupSheet" from the Run dropdown, and click Run once (authorize permissions).
 * 5. Click Deploy -> New deployment -> Type: Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into index.html (CONFIG.APPS_SCRIPT_URL).
 */

const SHEET_NAME = 'Responses';
const SUMMARY_SHEET_NAME = 'Summary';

const HEADERS = [
  'Registration ID',
  'Submitted At (IST)',
  'Full Name',
  'Mobile Number',
  'Participant Category',
  'Designation',
  'District / State / Office',
  'Other State / Office Details',
  'Attendance Status',
  'Arrival Date',
  'Arrival Time (IST)',
  'Departure Date',
  'Departure Time (IST)',
  'Overnight Stay',
  'Travel Preset / Notes',
  'Source'
];

/**
 * Run once manually from Apps Script editor to initialize sheets and formatting.
 */
function setupSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateResponsesSheet_(ss);
  setupSummarySheet_(ss);
  SpreadsheetApp.flush();
  Logger.log('Setup complete on sheet: ' + sheet.getName());
}

function getOrCreateResponsesSheet_(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const sheets = ss.getSheets();
    if (sheets.length === 1 && sheets[0].getLastRow() === 0) {
      sheet = sheets[0];
      sheet.setName(SHEET_NAME);
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange
      .setBackground('#0F3D73')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setFontSize(10)
      .setVerticalAlignment('middle')
      .setWrap(true);
    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    // Set sensible column widths
    const widths = [125, 165, 190, 130, 175, 195, 210, 195, 220, 120, 130, 125, 135, 145, 190, 100];
    widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
  }
  return sheet;
}

function setupSummarySheet_(ss) {
  let summary = ss.getSheetByName(SUMMARY_SHEET_NAME);
  if (!summary) {
    summary = ss.insertSheet(SUMMARY_SHEET_NAME);
  }
  if (summary.getLastRow() === 0) {
    summary.getRange('A1:B1').setValues([['Workshop Registration Summary', 'Count']]);
    summary.getRange('A1:B1')
      .setBackground('#0F3D73')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');

    const rows = [
      ['Total Unique Submissions', `=COUNTA(${SHEET_NAME}!A2:A)`],
      ['Attending Both Days (7 & 8 Dec)', `=COUNTIF(${SHEET_NAME}!I2:I, "*Both Days*")`],
      ['Attending Day 1 Only (7 Dec)', `=COUNTIF(${SHEET_NAME}!I2:I, "*Day 1 Only*")`],
      ['Attending Day 2 Only (8 Dec)', `=COUNTIF(${SHEET_NAME}!I2:I, "*Day 2 Only*")`],
      ['Unable to Attend', `=COUNTIF(${SHEET_NAME}!I2:I, "*Unable*")`],
      ['AIILSG Team Count', `=COUNTIF(${SHEET_NAME}!E2:E, "*AIILSG*")`],
      ['UNICEF Team Count', `=COUNTIF(${SHEET_NAME}!E2:E, "*UNICEF*")`],
      ['Overnight Stay Requested', `=COUNTIF(${SHEET_NAME}!N2:N, "Yes*")`]
    ];
    summary.getRange(2, 1, rows.length, 2).setValues(rows);
    summary.setColumnWidth(1, 260);
    summary.setColumnWidth(2, 110);
  }
}

/**
 * Normalize Indian mobile number to last 10 digits.
 */
function normalizeMobile_(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

function isValidIndianMobile_(mobile10) {
  return /^[6-9]\d{9}$/.test(mobile10);
}

/**
 * Count how many participants are already registered from a given district
 * (excluding "Unable to attend" and non-district offices).
 */
function countByDistrict_(sheet, districtName) {
  const target = String(districtName || '').trim().toLowerCase();
  if (!target || target.indexOf('state office') !== -1 || target.indexOf('other state') !== -1 || target.indexOf('aiilsg') !== -1 || target.indexOf('unicef') !== -1) {
    return 0;
  }
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;

  const values = sheet.getRange(2, 7, lastRow - 1, 3).getValues(); // Col G (District), H (Other), I (Attendance)
  let count = 0;
  for (let i = 0; i < values.length; i++) {
    const rowDist = String(values[i][0] || '').trim().toLowerCase();
    const rowAtt = String(values[i][2] || '').trim().toLowerCase();
    if (rowDist === target && rowAtt.indexOf('unable') === -1) {
      count++;
    }
  }
  return count;
}

/**
 * Find an existing registration by 10-digit mobile number.
 */
function findByMobile_(sheet, mobile10) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  // Columns A..I (1..9) cover ID, Timestamp, Name, Mobile, Category, Designation, District, Other, Attendance
  const values = sheet.getRange(2, 1, lastRow - 1, 9).getValues();
  for (let i = 0; i < values.length; i++) {
    const rowMobile = normalizeMobile_(values[i][3]);
    if (rowMobile && rowMobile === mobile10) {
      return {
        registrationId: String(values[i][0] || ''),
        submittedAt: String(values[i][1] || ''),
        name: String(values[i][2] || ''),
        mobile: rowMobile,
        category: String(values[i][4] || ''),
        designation: String(values[i][5] || ''),
        districtOrOffice: String(values[i][6] || ''),
        attendance: String(values[i][8] || '')
      };
    }
  }
  return null;
}

function jsonResponse_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^[a-zA-Z_$][0-9a-zA-Z_$.]*$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * GET endpoint:
 *  - ?action=checkMobile&mobile=9876543210
 *  - ?action=health
 */
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = String(params.action || 'health');
  const callback = params.callback ? String(params.callback) : '';

  try {
    if (action === 'checkMobile') {
      const mobile10 = normalizeMobile_(params.mobile);
      if (!isValidIndianMobile_(mobile10)) {
        return jsonResponse_({
          ok: false,
          error: 'Invalid 10-digit mobile number.'
        }, callback);
      }

      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = getOrCreateResponsesSheet_(ss);
      const existing = findByMobile_(sheet, mobile10);

      return jsonResponse_({
        ok: true,
        exists: Boolean(existing),
        record: existing
      }, callback);
    }

    if (action === 'checkDistrict') {
      const district = String(params.district || '').trim();
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = getOrCreateResponsesSheet_(ss);
      const count = countByDistrict_(sheet, district);
      return jsonResponse_({
        ok: true,
        district: district,
        count: count,
        limit: 2,
        full: count >= 2
      }, callback);
    }

    return jsonResponse_({
      ok: true,
      service: 'FSSM & PWMU Workshop Registration API',
      timestamp: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm a z')
    }, callback);
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : 'Server error'
    }, callback);
  }
}

/**
 * POST endpoint:
 * Receives text/plain JSON payload (avoids CORS preflight on Netlify -> Apps Script).
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const fullName = String(data.fullName || '').trim();
    const mobile10 = normalizeMobile_(data.mobile);
    const category = String(data.category || '').trim();
    const designation = String(data.designation || '').trim();
    const districtOrOffice = String(data.districtOrOffice || '').trim();
    const otherLocationDetails = String(data.otherLocationDetails || '').trim();
    const attendance = String(data.attendance || '').trim();
    const arrivalDate = String(data.arrivalDate || '').trim();
    const arrivalTime = String(data.arrivalTime || '').trim();
    const departureDate = String(data.departureDate || '').trim();
    const departureTime = String(data.departureTime || '').trim();
    const overnightStay = String(data.overnightStay || '').trim();
    const travelPreset = String(data.travelPreset || '').trim();

    if (!fullName || fullName.length < 2) {
      return jsonResponse_({ ok: false, error: 'Full name is required.' });
    }
    if (!isValidIndianMobile_(mobile10)) {
      return jsonResponse_({ ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (!category || !districtOrOffice || !attendance) {
      return jsonResponse_({ ok: false, error: 'Required workshop fields are missing.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getOrCreateResponsesSheet_(ss);
    setupSummarySheet_(ss);

    // Server-side duplicate check by mobile number
    const existing = findByMobile_(sheet, mobile10);
    if (existing) {
      return jsonResponse_({
        ok: false,
        duplicate: true,
        message: 'This mobile number is already registered.',
        record: existing
      });
    }

    // Server-side max 2 participants per district check (when attending)
    if (attendance.toLowerCase().indexOf('unable') === -1) {
      const distCount = countByDistrict_(sheet, districtOrOffice);
      if (distCount >= 2) {
        return jsonResponse_({
          ok: false,
          districtFull: true,
          message: 'Maximum 2 participants from ' + districtOrOffice + ' are already registered.'
        });
      }
    }

    const nextSeq = Math.max(1, sheet.getLastRow());
    const regId = 'WS26-' + String(nextSeq).padStart(3, '0');
    const submittedAt = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a');

    const row = [
      regId,
      submittedAt,
      fullName,
      "'" + mobile10, // Keep leading format clean as text
      category,
      designation || category,
      districtOrOffice,
      otherLocationDetails || '-',
      attendance,
      arrivalDate || '-',
      arrivalTime || '-',
      departureDate || '-',
      departureTime || '-',
      overnightStay || '-',
      travelPreset || '-',
      'Netlify Web Form'
    ];

    sheet.appendRow(row);

    return jsonResponse_({
      ok: true,
      registrationId: regId,
      submittedAt: submittedAt,
      record: {
        registrationId: regId,
        submittedAt: submittedAt,
        name: fullName,
        mobile: mobile10,
        category: category,
        designation: designation || category,
        districtOrOffice: districtOrOffice,
        attendance: attendance
      }
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : 'Unable to save registration.'
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}
