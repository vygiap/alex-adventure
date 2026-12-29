/**
 * @OnlyCurrentDoc
 * Saves play reports from The Ember Trail in this Google Sheet. It can only write to this one Sheet, and it never shows what is in it.
 * How to set it up: see "Send play reports by itself" in the README.
 */
const TAB = 'Reports', HEAD = ['Received', 'Device', 'Play', 'Part', 'Text'], MOST_ROWS = 3000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = e.postData.contents; if (body.length > 400000) return answer(false);
    const { device, rows } = JSON.parse(body);
    if (!/^[a-z0-9]{6,12}$/.test(device) || !Array.isArray(rows) || rows.length > 50) return answer(false);
    // Only text that looks like a play report is kept, so nothing can be saved as a formula.
    const good = rows.every(r => /^(summary|\d{10})$/.test(r.play) && Number.isInteger(r.part) && r.part >= 0 && r.part < 50 && typeof r.text === 'string' && r.text.length <= 45000 && /^(THE EMBER TRAIL|PLAY )/.test(r.text));
    if (!good) return answer(false);
    const book = SpreadsheetApp.getActiveSpreadsheet(); let tab = book.getSheetByName(TAB);
    if (!tab) { tab = book.insertSheet(TAB); tab.appendRow(HEAD); tab.setFrozenRows(1); }
    const last = tab.getLastRow(), where = new Map(); if (last > 1) tab.getRange(2, 2, last - 1, 3).getValues().forEach((v, i) => where.set(v.join('|'), i + 2));
    let next = last + 1;
    for (const r of rows) {
      // A play that goes on after it was sent replaces its own row.
      const key = [device, r.play, r.part].join('|'); let at = where.get(key);
      if (!at) { if (next > MOST_ROWS) return answer(false); at = next++; where.set(key, at); }
      if (at > tab.getMaxRows()) tab.insertRowsAfter(tab.getMaxRows(), 100);
      tab.getRange(at, 1, 1, 5).setValues([[new Date(), device, r.play, r.part, r.text]]);
    }
    SpreadsheetApp.flush(); return answer(true);
  } catch (err) { return answer(false); } finally { lock.releaseLock(); }
}
const answer = ok => ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
