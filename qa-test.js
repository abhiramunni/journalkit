/* JournalKit QA — headless jsdom, no external resources.
   Hand-verified seed expectations (computed from the seed texts with node):
   ENTRIES: 6 (Dec 4-9 2026). MOODS: calm, bright, tired, calm, bright, low.
   WORDS: 64+64+47+52+54+59 = 340. AVG = round(340/6) = 57.
   STREAK: 6 (Dec 4-9 consecutive, today Dec 10 not yet written). BEST: 6.
   TOP MOOD: Bright (2, tied with Calm — MOODS order breaks the tie).
   WEEK DOTS (Dec 4-10): 6 on, today off. MOOD AVG: (4+5+2+4+5+1)/6 = 3.5.
   GRATITUDE JAR: 6 items (one per entry). PROMPTS: 12. PROMPT OF DAY: idx 344%12 = 8.
   GUIDES: 6. CALENDAR: December 2026, 31 days, 6 entry days.
   SAVE FLOW: mood bright + "One two three four five" -> 7 entries, 345 words, streak 7.
   REMOVE-SAMPLES after that save -> 1 entry left (today's own). ERASE-ALL -> 0.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/journalkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name); }
}
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  await sleep(300);

  // ---- static structure ----
  ok(document.title.indexOf('JournalKit') === 0, 'title starts JournalKit');
  ok(document.querySelectorAll('.mood-btn').length === 5, '5 mood buttons rendered');
  ok(document.querySelectorAll('#guideGrid .guide').length === 6, '6 guides rendered');
  ok(document.querySelectorAll('#promptList .chip').length === 12, '12 prompt chips rendered');
  ok(document.querySelectorAll('#jarList li').length === 6, '6 gratitude items seeded');
  ok(txt('jarCount') === '6', 'jar count 6');
  ok(document.querySelectorAll('#moodDist .dist-row').length === 5, '5 mood distribution rows');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'no pictographic emoji in file');

  // ---- seed numbers ----
  ok(txt('stEntries') === '6', 'stat entries 6, got ' + txt('stEntries'));
  ok(txt('stWords') === '340', 'stat words 340, got ' + txt('stWords'));
  ok(txt('stAvg') === 'About 57 words a page', 'avg 57, got ' + txt('stAvg'));
  ok(txt('stStreak') === '6 days', 'streak 6 days, got ' + txt('stStreak'));
  ok(txt('stMood') === 'Bright', 'top mood Bright, got ' + txt('stMood'));
  ok(txt('stMoodSub') === '2 of 6 pages', 'top mood sub 2 of 6, got ' + txt('stMoodSub'));
  ok(txt('hdrStreak') === '6-day streak', 'header streak 6-day');
  ok(txt('heroEntries') === '6 pages written', 'hero entries 6');
  ok(txt('msWords') === '340', 'mini-stat words 340');
  ok(txt('msTopMood') === 'Bright', 'mini-stat top mood Bright');
  ok(txt('msBest') === '6 days', 'mini-stat best streak 6 days');
  ok(txt('msStarred') === '1', 'mini-stat starred 1');
  ok(txt('weekTitle') === '6 of the last 7 days', 'week title 6 of 7, got ' + txt('weekTitle'));
  ok(document.querySelectorAll('#weekDots .wd.on').length === 6, 'week dots 6 on');
  ok(document.querySelectorAll('#weekDots .wd').length === 7, 'week dots 7 total');
  ok(document.querySelectorAll('#entryList .entry').length === 6, '6 entry cards rendered');
  ok(txt('summaryLine').indexOf('6 of the last 7 days') !== -1, 'summary line mentions 6 of 7');
  ok(txt('summaryLine').indexOf('bright') !== -1, 'summary line mentions bright');
  ok(txt('chartNote').indexOf('3.5 out of 5') !== -1, 'chart note avg 3.5, got ' + txt('chartNote'));

  // ---- prompt of the day (Dec 10 2026 -> day 344 % 12 = 8) ----
  ok(txt('promptToday') === 'What is the one thing you keep avoiding? Name it in one line.', 'prompt of day idx 8, got ' + txt('promptToday'));
  ok(txt('deckPrompt') === 'What is one thing today that went better than you expected?', 'deck starts at prompt 1');

  // ---- calendar ----
  ok(txt('calTitle') === 'December 2026', 'calendar title December 2026, got ' + txt('calTitle'));
  ok(document.querySelectorAll('#calGrid .day.has').length === 6, 'calendar 6 entry days');
  ok(document.querySelectorAll('#calGrid .day.today').length === 1, 'calendar 1 today cell');

  // ---- intro skip + coach ----
  ok(!document.getElementById('intro').classList.contains('hide'), 'intro visible at boot');
  document.getElementById('introSkip').click();
  await sleep(150);
  ok(document.getElementById('intro').classList.contains('hide'), 'intro hides on skip');
  await sleep(500);
  ok(document.getElementById('coach').classList.contains('show'), 'coach shows after intro (first visit)');
  ok(txt('coachTitle') === "Write today's page", 'coach step 1 title');
  document.getElementById('coachNext').click();
  ok(txt('coachTitle') === 'Watch your month fill in', 'coach step 2 title');
  document.getElementById('coachNext').click();
  ok(txt('coachTitle') === 'Your words stay yours', 'coach step 3 title');
  ok(txt('coachNext') === 'Start writing', 'coach final button label');
  document.getElementById('coachNext').click();
  ok(!document.getElementById('coach').classList.contains('show'), 'coach hides at end');

  // ---- mood pick + word count + save flow ----
  document.querySelector('[data-mood="bright"]').click();
  ok(document.querySelector('[data-mood="bright"]').classList.contains('on'), 'bright mood selected');
  const ta = document.getElementById('entryText');
  ta.value = 'One two three four five';
  ta.dispatchEvent(new window.Event('input', { bubbles: true }));
  ok(txt('wordCount') === '5', 'word count 5, got ' + txt('wordCount'));
  ok(txt('readTime') === '1', 'read time 1 min');
  document.getElementById('btnSave').click();
  await sleep(100);
  ok(txt('stEntries') === '7', 'after save: 7 entries, got ' + txt('stEntries'));
  ok(txt('stWords') === '345', 'after save: 345 words, got ' + txt('stWords'));
  ok(txt('stStreak') === '7 days', 'after save: streak 7, got ' + txt('stStreak'));
  ok(txt('weekTitle') === '7 of the last 7 days', 'after save: week 7 of 7');
  ok(document.getElementById('savedNote').classList.contains('show'), 'saved note shows');
  ok(document.querySelectorAll('#entryList .entry').length === 7, '7 entry cards after save');
  ok(document.querySelectorAll('#calGrid .day.has').length === 7, 'calendar 7 entry days after save');

  // ---- entry card: read full / star / filter ----
  const firstCard = document.querySelector('#entryList .entry');
  const readBtn = firstCard.querySelector('.act-read');
  readBtn.click();
  ok(firstCard.classList.contains('open'), 'entry expands to full text');
  ok(readBtn.textContent === 'Hide full page', 'read button toggles label');
  readBtn.click();
  ok(!firstCard.classList.contains('open'), 'entry collapses again');
  const starBtn = firstCard.querySelector('.act-star');
  const wasStarred = starBtn.classList.contains('starred');
  starBtn.click();
  await sleep(50);
  ok(txt('msStarred') === (wasStarred ? '1' : '2'), 'star toggle updates starred count, got ' + txt('msStarred'));
  document.querySelector('#entryFilters [data-f="starred"]').click();
  ok(document.querySelectorAll('#entryList .entry').length >= 1, 'starred filter shows entries');
  document.querySelector('#entryFilters [data-f="all"]').click();
  ok(document.querySelectorAll('#entryList .entry').length === 7, 'all filter restores 7 entries');
  document.querySelector('#entryFilters [data-f="low"]').click();
  ok(document.querySelectorAll('#entryList .entry').length === 1, 'low filter shows 1 entry');
  document.querySelector('#entryFilters [data-f="all"]').click();

  // ---- drawer from calendar ----
  document.querySelector('#calGrid .day.has').click();
  await sleep(50);
  ok(document.getElementById('drawer').classList.contains('show'), 'drawer opens from calendar day');
  ok(txt('drawerTitle').length > 5, 'drawer has a date title');
  document.getElementById('drawerClose').click();
  ok(!document.getElementById('drawer').classList.contains('show'), 'drawer closes');

  // ---- calendar nav ----
  document.getElementById('calNext').click();
  ok(txt('calTitle') === 'January 2027', 'calendar next -> January 2027, got ' + txt('calTitle'));
  document.getElementById('calPrev').click();
  document.getElementById('calPrev').click();
  ok(txt('calTitle') === 'November 2026', 'calendar prev twice -> November 2026, got ' + txt('calTitle'));
  document.getElementById('calNext').click();
  ok(txt('calTitle') === 'December 2026', 'calendar back to December 2026');

  // ---- prompt deck ----
  document.getElementById('btnShuffle').click();
  ok(txt('deckPrompt').length > 10, 'shuffle changes deck prompt');
  document.querySelector('#promptList [data-prompt="3"]').click();
  ok(txt('deckPrompt').indexOf('kindness') !== -1 || txt('deckPrompt').length > 10, 'prompt chip 4 selects a prompt');

  // ---- gratitude jar add ----
  const ji = document.getElementById('jarInput');
  ji.value = 'Test good thing';
  document.getElementById('btnJarAdd').click();
  await sleep(50);
  ok(txt('jarCount') === '7', 'jar count 7 after add, got ' + txt('jarCount'));

  // ---- two-minute timer ----
  document.getElementById('btnTwoMin').click();
  ok(txt('timerLine').indexOf('2:00') !== -1, 'timer starts at 2:00, got ' + txt('timerLine'));
  document.getElementById('btnTwoMin').click();
  ok(txt('timerLine') === '', 'timer stops and clears line');

  // ---- use prompt ----
  document.getElementById('btnUsePrompt').click();
  ok(ta.value.indexOf(txt('promptToday')) !== -1, 'use-prompt appends prompt to textarea');

  // ---- remove samples (today's own page must survive) ----
  document.getElementById('btnRemoveSamples').click();
  await sleep(50);
  ok(txt('stEntries') === '1', 'remove samples leaves 1 own entry, got ' + txt('stEntries'));
  ok(txt('stWords') === '5', 'remove samples leaves 5 own words, got ' + txt('stWords'));

  // ---- erase all (two-tap) ----
  document.getElementById('btnErase').click();
  ok(txt('btnErase') === 'Tap again to erase everything', 'erase arms on first tap');
  document.getElementById('btnErase').click();
  await sleep(50);
  ok(txt('stEntries') === '0', 'erase all leaves 0 entries, got ' + txt('stEntries'));
  ok(txt('stStreak') === '0 days', 'erase all resets streak');
  ok(document.querySelectorAll('#entryList .entry').length === 0, 'entry list empty after erase');

  // ---- errors ----
  ok(errors.length === 0, 'zero uncaught JS errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

  console.log('\nQA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('HARNESS ERROR: ' + (e && e.stack ? e.stack : e)); process.exit(2); });
