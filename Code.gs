/**
 * BraCode - editing backend (standalone Google Apps Script).
 * PINs live in: Project Settings > Script properties > USERS
 * Example value:  Anna:482913, Tom:105577
 */
var SHEET_ID = '1g6jG9dZTZFhDfw1doteI7hyj2sjFBLUf7do48qvXccE';
var CATEGORIES = ['AMB', 'FRU', 'VEG', 'CHI', 'FRO', 'NOF', 'BUL'];
var SESSION_SECONDS = 15 * 60;
var MAX_FAILS = 20;          // wrong PINs before everyone is locked out
var LOCK_SECONDS = 10 * 60;
var COLS = 10;               // A..J

/** Run this once from the editor. */
function setup() {
  var sheet = productSheet_();
  if (CATEGORIES.indexOf(String(sheet.getRange(1, 2).getValue()).trim().toUpperCase()) > -1) {
    throw new Error('Row 1 must be a header row.');
  }
  if (sheet.getMaxColumns() < COLS) sheet.insertColumnsAfter(sheet.getMaxColumns(), COLS - sheet.getMaxColumns());
  var head = sheet.getRange(1, 9, 1, 2).getValues()[0];
  if (head[0] !== 'ID' || head[1] !== 'Hidden') {
    if (sheet.getLastRow() > 0) {
      var used = sheet.getRange(1, 9, sheet.getLastRow(), 2).getValues()
        .some(function (r) { return r[0] !== '' || r[1] !== ''; });
      if (used) throw new Error('Columns I and J must be empty.');
    }
    sheet.getRange(1, 9, 1, 2).setValues([['ID', 'Hidden']]);
  }
  fillIds_(sheet);
  logSheet_();
  var count = Object.keys(users_()).length;
  if (!count) throw new Error('Add the USERS script property, then run setup again.');
  console.log('Ready. Users: ' + count);
}

function doPost(e) {
  var out;
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req = JSON.parse(e.postData.contents);
    if (req.action === 'login') out = login_(String(req.pin || ''));
    else if (req.action === 'save') out = save_(req);
    else if (req.action === 'hide') out = hide_(req);
    else out = { error: 'Unknown request.' };
  } catch (err) {
    console.error(err);
    out = { error: 'Server error. Please try again.' };
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Sign in ---------- */

function users_() {
  var raw = PropertiesService.getScriptProperties().getProperty('USERS') || '';
  var map = {};
  raw.split(/[,\n;]+/).forEach(function (part) {
    var m = part.match(/^\s*(.+?)\s*:\s*(\d{6})\s*$/);
    if (m) map[m[2]] = m[1];
  });
  return map;
}

function login_(pin) {
  var cache = CacheService.getScriptCache();
  var fails = Number(cache.get('fails') || 0);
  if (fails >= MAX_FAILS) return { error: 'Too many wrong PINs. Try again in 10 minutes.' };
  var name = users_()[pin];
  if (!name) {
    cache.put('fails', String(fails + 1), LOCK_SECONDS);
    return { error: 'Wrong PIN.' };
  }
  var token = Utilities.getUuid();
  cache.put('s_' + token, name, SESSION_SECONDS);
  var sheet = productSheet_();
  fillIds_(sheet);
  return { token: token, name: name, csv: csv_(sheet) };
}

function sessionUser_(token) {
  var cache = CacheService.getScriptCache();
  var name = cache.get('s_' + token);
  if (!name) return null;
  var users = users_();
  var stillAllowed = Object.keys(users).some(function (pin) { return users[pin] === name; });
  if (!stillAllowed) return null;
  cache.put('s_' + token, name, SESSION_SECONDS);
  return name;
}

/* ---------- Changes ---------- */

function save_(req) {
  var user = sessionUser_(req.token);
  if (!user) return { expired: true };

  var p = req.product || {};
  var id = String(p.id || '');
  var category = String(p.category || '').toUpperCase();
  var code = String(p.code || '').trim();
  var plu = String(p.plu || '').trim();
  var name = text_(p.name);

  if (!/^[\w-]{8,40}$/.test(id)) return { error: 'Invalid product ID.' };
  if (!name) return { error: 'Name is required.' };
  if (CATEGORIES.indexOf(category) < 0) return { error: 'Choose a category.' };
  if (!/^\d{0,14}$/.test(code)) return { error: 'Code must be numbers only.' };
  if (!/^\d{0,5}$/.test(plu)) return { error: 'PLU must be numbers only.' };
  if (!code && !plu) return { error: 'Enter a code or a PLU.' };

  if (p.substituted) {
    if (code) code += '*'; else plu += '*';
  }

  var sheet = productSheet_();
  var row = findRow_(sheet, id);
  var isNew = !row;
  if (isNew && !req.isNew) return { error: 'This product is no longer in the sheet.' };
  if (isNew) row = lastDataRow_(sheet) + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);

  var before = isNew ? '' : rowText_(sheet, row);
  sheet.getRange(row, 2).setValue(category);
  sheet.getRange(row, 3, 1, 6)
    .setNumberFormat('@')
    .setValues([[code, plu, name, text_(p.description), text_(p.size), text_(p.brand)]]);
  sheet.getRange(row, 1).setFormula('=E' + row + ' & " " & F' + row);
  sheet.getRange(row, 9).setValue(id);
  SpreadsheetApp.flush();

  log_(user, isNew ? 'ADD' : 'EDIT', id, before, rowText_(sheet, row));
  return { ok: true, csv: csv_(sheet) };
}

function hide_(req) {
  var user = sessionUser_(req.token);
  if (!user) return { expired: true };
  var sheet = productSheet_();
  var row = findRow_(sheet, String(req.id || ''));
  if (!row) return { error: 'This product is no longer in the sheet.' };
  sheet.getRange(row, 10).setValue(req.hidden ? 'yes' : '');
  SpreadsheetApp.flush();
  log_(user, req.hidden ? 'HIDE' : 'UNHIDE', req.id, '', rowText_(sheet, row));
  return { ok: true, csv: csv_(sheet) };
}

/* ---------- Helpers ---------- */

function productSheet_() {
  return SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
}

/** Plain text only: nothing typed in the app may become a formula. */
function text_(value) {
  return String(value || '').replace(/\s+/g, ' ').trim().replace(/^[=+\s]+/, '').slice(0, 80);
}

/** Last row with real data in B..H (column A may hold formulas further down). */
function lastDataRow_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return 1;
  var values = sheet.getRange(1, 2, last, 7).getDisplayValues();
  for (var i = values.length - 1; i > 0; i--) {
    if (values[i].join('').trim()) return i + 1;
  }
  return 1;
}

/** Gives an ID to rows that were typed into the sheet by hand. */
function fillIds_(sheet) {
  var last = lastDataRow_(sheet);
  if (last < 2) return;
  var data = sheet.getRange(2, 2, last - 1, 7).getDisplayValues();
  var range = sheet.getRange(2, 9, last - 1, 1);
  var ids = range.getValues();
  var seen = {}, changed = false;
  ids.forEach(function (cell, i) {
    if (!data[i].join('').trim()) return;
    if (!cell[0] || seen[cell[0]]) { cell[0] = Utilities.getUuid(); changed = true; }
    seen[cell[0]] = true;
  });
  if (changed) range.setValues(ids);
}

function findRow_(sheet, id) {
  var last = sheet.getLastRow();
  if (!id || last < 2) return 0;
  var ids = sheet.getRange(1, 9, last, 1).getValues();
  for (var i = 1; i < ids.length; i++) {
    if (ids[i][0] === id) return i + 1;
  }
  return 0;
}

function rowText_(sheet, row) {
  return sheet.getRange(row, 2, 1, 7).getDisplayValues()[0].join(' | ');
}

function csv_(sheet) {
  var rows = sheet.getRange(1, 1, Math.max(lastDataRow_(sheet), 1), COLS).getDisplayValues();
  return rows.map(function (r) {
    return r.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\n');
}

/** The log is a separate, private spreadsheet in your Drive. */
function logSheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('LOG_ID');
  if (id) return SpreadsheetApp.openById(id).getSheets()[0];
  var book = SpreadsheetApp.create('Product Finder - change log');
  props.setProperty('LOG_ID', book.getId());
  var sheet = book.getSheets()[0];
  sheet.appendRow(['Time', 'User', 'Action', 'ID', 'Before', 'After']);
  return sheet;
}

function log_(user, action, id, before, after) {
  logSheet_().appendRow([new Date(), user, action, id, before, after]);
}
