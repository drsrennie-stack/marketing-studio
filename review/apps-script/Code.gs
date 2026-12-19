/**
 * Review Inbox: saves every review from the review pages into this Google Sheet
 * and emails the sheet's owner each time one arrives.
 *
 * One-time setup:
 *  1. In the Sheet: Extensions > Apps Script. Delete what is there and paste this file.
 *  2. Pick "setup" in the function menu at the top and press Run. Allow access when Google asks.
 *     It builds the tabs and puts your private inbox key on the Settings tab.
 *  3. Deploy > New deployment > type Web app. Execute as: Me. Who has access: Anyone. Deploy.
 *  4. Copy the Web app URL and send it to Claude (it goes in review/config.js).
 * No passwords or keys live in GitHub. The inbox key stays in this Sheet only.
 */

const REVIEWS = 'Reviews';
const ITEMS = 'Items';
const SETTINGS = 'Settings';
const REVIEW_HEAD = ['Received', 'Business', 'Page', 'Page title', 'Reviewer', 'Approved', 'Changes', 'Not marked', 'Overall notes', 'Review ID'];
const ITEM_HEAD = ['Received', 'Business', 'Page', 'Reviewer', 'Item date', 'Item', 'Decision', 'Notes', 'Review ID'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const make = (name, head) => {
    let sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(head);
      sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#1D1D1B').setFontColor('#FFFFFF');
      sh.setFrozenRows(1);
    }
    return sh;
  };
  make(REVIEWS, REVIEW_HEAD);
  make(ITEMS, ITEM_HEAD);
  const st = ss.getSheetByName(SETTINGS) || ss.insertSheet(SETTINGS);
  const props = PropertiesService.getScriptProperties();
  let key = props.getProperty('INBOX_KEY');
  if (!key) { key = Utilities.getUuid().replace(/-/g, '').slice(0, 20); props.setProperty('INBOX_KEY', key); }
  st.clear();
  st.getRange('A1:B4').setValues([
    ['Inbox key (keep private)', key],
    ['Email alerts to', Session.getEffectiveUser().getEmail()],
    ['Email alerts on? (yes/no)', 'yes'],
    ['Set up on', new Date()]
  ]);
  st.getRange('A1:A4').setFontWeight('bold');
  st.autoResizeColumns(1, 2);
  const first = ss.getSheetByName('Sheet1');
  if (first && first.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(first);
}

function clean_(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, max || 2000); }
// Stop spreadsheet formulas sneaking in from a text box.
function cell_(v, max) { const s = clean_(v, max); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return json_({ ok: true }); // spam trap field, people never fill it
    const items = Array.isArray(d.items) ? d.items.slice(0, 200) : [];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date();
    const id = 'R' + now.getTime().toString(36) + Math.floor(Math.random() * 1e4);
    const biz = cell_(d.business, 80), page = cell_(d.page, 120), title = cell_(d.pageTitle, 160), who = cell_(d.reviewer, 80) || 'No name given';
    // kind "form" = a questionnaire: each item is a question and its answer, nothing to approve.
    const form = d.kind === 'form';
    items.forEach(x => { if (form) x.choice = 'Answer'; });
    const approved = form ? 0 : items.filter(x => x.choice === 'Approve').length;
    const changes = form ? 0 : items.filter(x => x.choice && x.choice !== 'Approve').length;
    const blank = form ? items.filter(x => !String(x.notes || '').trim()).length : items.length - approved - changes;
    lock.waitLock(20000);
    ss.getSheetByName(REVIEWS).appendRow([now, biz, page, title, who, approved, changes, blank, cell_(d.overall, 4000), id]);
    if (items.length) {
      const rows = items.map(x => [now, biz, page, who, cell_(x.date, 40), cell_(x.title, 200), cell_(x.choice, 40) || 'Not marked', cell_(x.notes, 2000), id]);
      const sh = ss.getSheetByName(ITEMS);
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
    }
    lock.releaseLock();
    notify_(ss, { form, biz, title, page, who, approved, changes, blank, overall: clean_(d.overall, 4000), items, link: clean_(d.link, 300) });
    return json_({ ok: true, id });
  } catch (err) {
    try { lock.releaseLock(); } catch (x) {}
    return json_({ ok: false, error: String(err) });
  }
}

function notify_(ss, r) {
  const st = ss.getSheetByName(SETTINGS);
  const to = st ? String(st.getRange('B2').getValue()) : '';
  const on = st ? String(st.getRange('B3').getValue()).toLowerCase() !== 'no' : true;
  if (!to || !on) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rows = r.items.map(x => {
    const ch = r.form ? '' : (clean_(x.choice, 40) || 'Not marked');
    const color = ch === 'Approve' ? '#2F6B47' : ch === 'Not marked' ? '#66635D' : '#A3321F';
    return `<tr><td style="padding:8px;border-bottom:1px solid #E4E0D8;color:#45433F">${esc(clean_(x.date, 40))}</td><td style="padding:8px;border-bottom:1px solid #E4E0D8">${esc(clean_(x.title, 200))}</td><td style="padding:8px;border-bottom:1px solid #E4E0D8;color:${color};font-weight:600">${esc(ch)}</td><td style="padding:8px;border-bottom:1px solid #E4E0D8">${esc(clean_(x.notes, 2000))}</td></tr>`;
  }).join('');
  const html = `<div style="font-family:Helvetica,Arial,sans-serif;color:#1D1D1B;max-width:720px">
<p style="font-size:13px;color:#66635D;margin:0">${esc(r.biz)}</p>
<h2 style="margin:4px 0 12px">${esc(r.who)} ${r.form ? 'answered' : 'reviewed'} ${esc(r.title || r.page)}</h2>
${r.form ? `<p style="font-size:15px">${r.items.length - r.blank} questions answered, ${r.blank} left blank</p>` : `<p style="font-size:15px"><b style="color:#2F6B47">${r.approved} approved</b> &nbsp; <b style="color:#A3321F">${r.changes} need changes</b> &nbsp; <span style="color:#66635D">${r.blank} not marked</span></p>`}
${r.overall ? `<p style="background:#F3F1EC;padding:12px;border-radius:6px"><b>Overall notes:</b> ${esc(r.overall)}</p>` : ''}
<table style="border-collapse:collapse;font-size:14px;width:100%"><tr style="text-align:left;color:#66635D">${r.form ? '<th style="padding:8px">Section</th><th style="padding:8px">Question</th><th style="padding:8px"></th><th style="padding:8px">Answer</th>' : '<th style="padding:8px">Date</th><th style="padding:8px">Item</th><th style="padding:8px">Decision</th><th style="padding:8px">Notes</th>'}</tr>${rows}</table>
<p style="font-size:13px;color:#66635D;margin-top:16px">Saved in your Review Inbox sheet: <a href="${ss.getUrl()}">open the sheet</a>${r.link ? ` · <a href="${esc(r.link)}">open the review page</a>` : ''}</p></div>`;
  MailApp.sendEmail({ to, subject: r.form ? `New answers: ${r.who}, ${r.title || r.page}` : `New review: ${r.who}, ${r.title || r.page} (${r.approved} approved, ${r.changes} changes)`, htmlBody: html, name: 'Review Inbox' });
}

// Your inbox page reads reviews here. It needs the private key from the Settings tab.
function doGet(e) {
  const key = PropertiesService.getScriptProperties().getProperty('INBOX_KEY');
  if (!key || !e || !e.parameter || e.parameter.key !== key) return json_({ ok: false, error: 'locked' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const read = name => {
    const v = ss.getSheetByName(name).getDataRange().getValues();
    const head = v.shift() || [];
    return v.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] instanceof Date ? r[i].toISOString() : r[i]])));
  };
  return json_({ ok: true, sheet: ss.getUrl(), reviews: read(REVIEWS), items: read(ITEMS) });
}
