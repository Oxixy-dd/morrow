const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const build = process.env.MORROW_TEST_BUILD;
const { tarotDeck } = require(path.join(build, 'data/tarot.js'));
const { localDateKey, shiftDate, isLocalDate } = require(path.join(build, 'utils/date.js'));
const { createLocalStore, emptyData, STORAGE_KEY, defaultProfile } = require(path.join(build, 'services/local-store.js'));
const { validateProfile, parseData } = require(path.join(build, 'services/validation.js'));
const { createDailyTarot, getTarotInspiration } = require(path.join(build, 'services/tarot.js'));
const { currentStreak, growthInsights } = require(path.join(build, 'services/growth.js'));
const { historyDates, reviewForDate } = require(path.join(build, 'services/history.js'));
const { randomOtherTrack } = require(path.join(build, 'services/audio.js'));

function memory() {
  const values = new Map();
  return { values, getItem: async key => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value); } };
}
const instant = () => new Date(2026, 11, 7, 23, 50);
const entry = (date, mood = 'good', text = 'A quiet moment today.') => ({ date, mood, text, reflections: [{ question: 'What felt lighter?', answer: 'A walk.' }] });

test('78 unique cards: 22 major arcana and 14 cards in each minor suit', () => {
  assert.equal(tarotDeck.length, 78);
  assert.equal(new Set(tarotDeck.map(card => card.id)).size, 78);
  assert.equal(new Set(tarotDeck.map(card => card.name)).size, 78);
  assert.equal(tarotDeck.filter(card => card.category === 'Major Arcana').length, 22);
  for (const suit of ['Wands', 'Cups', 'Swords', 'Pentacles']) assert.equal(tarotDeck.filter(card => card.suit === suit).length, 14);
  for (const card of tarotDeck) {
    assert.ok(card.uprightMeaning.length > 30 && card.reversedMeaning.length > 30 && card.explanation.length > 30);
    assert.notEqual(card.uprightMeaning, card.reversedMeaning);
    assert.equal(card.keywords.length, 3);
  }
});

test('every card can be selected with both orientations and its own meaning', () => {
  for (let i = 0; i < 78; i++) for (const orientation of ['upright', 'reversed']) {
    const numbers = [(i + 0.1) / 78, orientation === 'upright' ? 0.1 : 0.9];
    const card = createDailyTarot('2026-12-07', instant(), () => numbers.shift());
    assert.equal(card.cardId, tarotDeck[i].id);
    assert.equal(card.orientation, orientation);
    assert.equal(card.meaning, orientation === 'upright' ? tarotDeck[i].uprightMeaning : tarotDeck[i].reversedMeaning);
    assert.ok(card.guidance.includes(card.meaning));
  }
});

test('all 78 cards have distinct, stable colors and outfit suggestions', () => {
  const suggestions = tarotDeck.map((_, index) => {
    const numbers = [(index + 0.1) / 78, 0.1];
    return createDailyTarot('2026-12-07', instant(), () => numbers.shift()).inspiration;
  });
  assert.equal(new Set(suggestions.map(item => item.colorName)).size, 78);
  assert.equal(new Set(suggestions.map(item => item.colorHex)).size, 78);
  assert.equal(new Set(suggestions.map(item => item.outfitDescription)).size, 78);
  for (const item of suggestions) assert.match(item.colorHex, /^#[0-9A-F]{6}$/i);
});

test('legacy draws gain matching suggestions without redrawing or mutating stored records', async () => {
  const adapter = memory(); const store = createLocalStore(adapter, instant);
  const data = await store.draw((date, now) => createDailyTarot(date, now, () => 0));
  const card = data.tarots['2026-12-07']; const expected = card.inspiration;
  delete card.inspiration;
  adapter.values.set(STORAGE_KEY, JSON.stringify(data));
  const before = adapter.values.get(STORAGE_KEY);
  const restored = await store.draw(() => { throw new Error('Must not redraw'); });
  assert.deepEqual(getTarotInspiration(restored.tarots[card.date]), expected);
  assert.equal(adapter.values.get(STORAGE_KEY), before);
  const reversed = { ...card, orientation: 'reversed' };
  assert.equal(getTarotInspiration(reversed).colorName, expected.colorName);
  assert.notEqual(getTarotInspiration(reversed).outfitDescription, expected.outfitDescription);
  assert.throws(() => parseData(JSON.stringify({ ...data, tarots: { [card.date]: { ...card, inspiration: { ...expected, colorHex: 'broken' } } } })));
});

test('concurrent draws produce one daily record and one random selection', async () => {
  const adapter = memory(); const store = createLocalStore(adapter, instant); let draws = 0;
  const generate = (date, now) => { draws++; return createDailyTarot(date, now); };
  const results = await Promise.all(Array.from({ length: 20 }, () => store.draw(generate)));
  assert.equal(draws, 1);
  assert.equal(Object.keys(results[19].tarots).length, 1);
  const restarted = createLocalStore(adapter, instant);
  assert.deepEqual(await restarted.draw(() => { throw new Error('Must not redraw'); }), results[19]);
});

test('records survive recreating the service with a real file-backed adapter', async () => {
  const dir = path.join(build, 'disk-fixture'); await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `restart-${process.pid}.json`);
  const adapter = { getItem: async () => { try { return await fs.readFile(file, 'utf8'); } catch (error) { if (error.code === 'ENOENT') return null; throw error; } }, setItem: async (_, value) => { await fs.writeFile(file, value); } };
  const first = createLocalStore(adapter, instant);
  await first.saveJournal(entry('2026-12-07'));
  await first.draw(createDailyTarot);
  await first.saveProfile({ ...defaultProfile, nickname: 'River', birthday: '1999-06-14', gender: 'Non-binary', avatar: 'sun', focusTopics: ['Calm', 'Confidence'] });
  const snapshot = await first.read();
  const second = createLocalStore(adapter, instant);
  assert.deepEqual(await second.read(), snapshot);
  await fs.unlink(file);
});

test('a new local calendar day unlocks another draw without changing yesterday', async () => {
  const adapter = memory(); let now = new Date(2026, 11, 7, 23, 59, 59);
  const store = createLocalStore(adapter, () => now);
  const first = await store.draw(createDailyTarot);
  now = new Date(2026, 11, 8, 0, 0, 0);
  const second = await store.draw(createDailyTarot);
  assert.equal(Object.keys(second.tarots).length, 2);
  assert.deepEqual(second.tarots['2026-12-07'], first.tarots['2026-12-07']);
  assert.ok(second.tarots['2026-12-08']);
});

test('local date keys respect timezone boundaries rather than UTC dates', () => {
  const script = `const {localDateKey}=require(${JSON.stringify(path.join(build, 'utils/date.js'))});process.stdout.write(localDateKey(new Date('2026-12-08T02:30:00Z')));`;
  for (const [zone, expected] of [['America/Los_Angeles', '2026-12-07'], ['Asia/Shanghai', '2026-12-08']]) {
    const result = spawnSync(process.execPath, ['-e', script], { env: { ...process.env, TZ: zone }, encoding: 'utf8' });
    assert.equal(result.status, 0); assert.equal(result.stdout, expected);
  }
});

test('date arithmetic handles leap days, month/year boundaries, and daylight saving', () => {
  assert.equal(shiftDate('2024-03-01', -1), '2024-02-29');
  assert.equal(shiftDate('2027-01-01', -1), '2026-12-31');
  const script = `const {shiftDate}=require(${JSON.stringify(path.join(build, 'utils/date.js'))});process.stdout.write([shiftDate('2026-03-09',-1),shiftDate('2026-11-02',-1)].join(','));`;
  const result = spawnSync(process.execPath, ['-e', script], { env: { ...process.env, TZ: 'America/New_York' }, encoding: 'utf8' });
  assert.equal(result.stdout, '2026-03-08,2026-11-01');
  assert.equal(isLocalDate('2026-02-31'), false); assert.equal(isLocalDate('2024-02-29'), true);
  assert.equal(localDateKey(new Date(2026, 0, 2)), '2026-01-02');
});

test('journal works without a draw, and a later draw links the existing journal', async () => {
  const store = createLocalStore(memory(), instant);
  const first = await store.saveJournal(entry('2026-12-07'));
  assert.equal(first.journals['2026-12-07'].tarotDate, null);
  const second = await store.draw(createDailyTarot);
  assert.equal(second.journals['2026-12-07'].tarotDate, '2026-12-07');
});

test('journal save after a draw links only the matching date', async () => {
  const store = createLocalStore(memory(), instant); await store.draw(createDailyTarot);
  const sameDay = await store.saveJournal(entry('2026-12-07'));
  assert.equal(sameDay.journals['2026-12-07'].tarotDate, '2026-12-07');
  const previousDay = await store.saveJournal(entry('2026-12-06'));
  assert.equal(previousDay.journals['2026-12-06'].tarotDate, null);
});

test('editing a historical entry preserves createdAt and replaces rather than duplicates', async () => {
  let now = instant(); const store = createLocalStore(memory(), () => now);
  const initial = await store.saveJournal(entry('2026-12-05'));
  now = new Date(2026, 11, 8, 12);
  const updated = await store.saveJournal(entry('2026-12-05', 'okay', 'Edited entry.'));
  assert.equal(Object.keys(updated.journals).length, 1);
  assert.equal(updated.journals['2026-12-05'].createdAt, initial.journals['2026-12-05'].createdAt);
  assert.notEqual(updated.journals['2026-12-05'].updatedAt, initial.journals['2026-12-05'].updatedAt);
  assert.equal(updated.journals['2026-12-05'].text, 'Edited entry.');
  assert.deepEqual(updated.journals['2026-12-05'].reflections, entry('2026-12-05').reflections);
});

test('deletion removes the journal and leaves its tarot intact', async () => {
  const store = createLocalStore(memory(), instant); await store.draw(createDailyTarot); await store.saveJournal(entry('2026-12-07'));
  const result = await store.deleteJournal('2026-12-07');
  assert.equal(Object.keys(result.journals).length, 0); assert.ok(result.tarots['2026-12-07']);
  assert.deepEqual(await store.deleteJournal('2026-12-07'), result);
});

test('blank, invalid mood, impossible date, future, and oversized journals are rejected', async () => {
  const store = createLocalStore(memory(), instant);
  for (const value of [entry('2026-12-07', 'good', '  '), entry('2026-12-07', 'unknown'), entry('2026-02-31'), entry('2026-12-08'), entry('2026-12-07', 'good', 'a'.repeat(5001))]) await assert.rejects(store.saveJournal(value));
  assert.equal(Object.keys((await store.read()).journals).length, 0);
});

test('a write failure reports failure, preserves stored data, and allows retry', async () => {
  const adapter = memory(); const store = createLocalStore(adapter, instant);
  await store.saveJournal(entry('2026-12-06')); const before = adapter.values.get(STORAGE_KEY);
  const write = adapter.setItem; let fail = true;
  adapter.setItem = async (...args) => { if (fail) throw new Error('Disk full'); return write(...args); };
  await assert.rejects(store.draw(createDailyTarot));
  assert.equal(adapter.values.get(STORAGE_KEY), before);
  fail = false;
  assert.ok((await store.draw(createDailyTarot)).tarots['2026-12-07']);
});

test('corrupt or unsupported data is never silently replaced or reset', async () => {
  const adapter = memory(); const store = createLocalStore(adapter, instant);
  for (const raw of ['{broken', JSON.stringify({ ...emptyData(), version: 99 }), JSON.stringify({ ...emptyData(), tarots: { invalid: {} } })]) {
    adapter.values.set(STORAGE_KEY, raw);
    await assert.rejects(store.read()); await assert.rejects(store.draw(createDailyTarot));
    assert.equal(adapter.values.get(STORAGE_KEY), raw);
  }
});

test('profile validates required fields, real birthdays, email, topics, and avatar', () => {
  assert.equal(validateProfile(defaultProfile, '2026-12-07'), null);
  for (const change of [{ nickname: '' }, { birthday: '1998-02-31' }, { birthday: '2026-12-08' }, { email: 'invalid' }, { avatar: 'file:///temporary.jpg' }, { focusTopics: ['Unknown'] }, { focusTopics: ['Calm', 'Calm'] }]) assert.ok(validateProfile({ ...defaultProfile, ...change }, '2026-12-07'));
  assert.equal(validateProfile({ ...defaultProfile, avatar: 'data:image/jpeg;base64,YWJj' }, '2026-12-07'), null);
});

test('fresh install has no fictional journals, draws, mood values, or weekly summary', () => {
  const result = growthInsights(emptyData(), '2026-12-07');
  assert.equal(result.journalCount, 0); assert.equal(result.streak, 0);
  assert.equal(result.tarots.length, 0); assert.equal(result.recordedDates.size, 0);
  assert.equal(result.summary, null); assert.ok(result.points.every(point => point.value === null));
  assert.deepEqual(result.journalMoods, {});
});

test('monthly mood overview follows saved history, edits, deletion, and storage reload', async () => {
  const adapter = memory(); const store = createLocalStore(adapter, instant);
  const values = ['low', 'tender', 'okay', 'good', 'radiant'];
  for (let index = 0; index < values.length; index++) await store.saveJournal(entry(`2026-11-${24 + index}`, values[index]));
  let restored = await createLocalStore(adapter, instant).read();
  let insights = growthInsights(restored, '2026-12-07');
  for (let index = 0; index < values.length; index++) assert.equal(insights.journalMoods[`2026-11-${24 + index}`], values[index]);
  assert.equal(insights.journalMoods['2026-11-29'], undefined);
  assert.ok(insights.points.every(point => point.value === null));
  await store.saveJournal(entry('2026-11-24', 'radiant'));
  await store.deleteJournal('2026-11-25');
  restored = await createLocalStore(adapter, instant).read();
  insights = growthInsights(restored, '2026-12-07');
  assert.equal(insights.journalMoods['2026-11-24'], 'radiant');
  assert.equal(insights.journalMoods['2026-11-25'], undefined);
  assert.equal(Object.keys(insights.journalMoods).length, 4);
});

test('streak counts today or yesterday, and breaks at missing dates', async () => {
  const store = createLocalStore(memory(), instant);
  for (const date of ['2026-12-03', '2026-12-05', '2026-12-06']) await store.saveJournal(entry(date));
  let data = await store.read(); assert.equal(currentStreak(data.journals, '2026-12-07'), 2);
  data = await store.saveJournal(entry('2026-12-07')); assert.equal(currentStreak(data.journals, '2026-12-07'), 3);
  assert.equal(currentStreak(data.journals, '2026-12-09'), 0);
});

test('growth reflects edits and deletions; missing moods remain gaps', async () => {
  const store = createLocalStore(memory(), instant);
  await store.saveJournal(entry('2026-12-01', 'low'));
  await store.saveJournal(entry('2026-12-05', 'good'));
  let data = await store.saveJournal(entry('2026-12-07', 'radiant'));
  let insights = growthInsights(data, '2026-12-07');
  assert.equal(insights.journalCount, 3); assert.equal(insights.points[1].value, null);
  assert.equal(insights.points[0].value, 1); assert.equal(insights.points[6].value, 5);
  assert.ok(insights.summary.includes('3 entries')); assert.ok(insights.summary.includes('3.3 out of 5'));
  data = await store.saveJournal(entry('2026-12-07', 'okay'));
  insights = growthInsights(data, '2026-12-07'); assert.equal(insights.points[6].value, 3);
  data = await store.deleteJournal('2026-12-07');
  insights = growthInsights(data, '2026-12-07'); assert.equal(insights.journalCount, 2);
  assert.equal(insights.points[6].value, null); assert.equal(insights.recordedDates.has('2026-12-07'), false);
});

test('weekly window excludes older records and orders real tarot history newest first', async () => {
  let now = new Date(2026, 10, 30, 12); const store = createLocalStore(memory(), () => now);
  await store.saveJournal(entry('2026-11-30')); await store.draw(createDailyTarot);
  now = instant(); await store.saveJournal(entry('2026-12-07', 'good'));
  const data = await store.draw(createDailyTarot); const result = growthInsights(data, '2026-12-07');
  assert.equal(result.journalCount, 2); assert.ok(result.summary.includes('1 entry'));
  assert.deepEqual(result.tarots.map(card => card.date), ['2026-12-07', '2026-11-30']);
  assert.equal(parseData(JSON.stringify(data)).journals['2026-11-30'].date, '2026-11-30');
});

test('history reviews tarot-only, journal-only, and linked dates without generating data', async () => {
  let now = new Date(2026, 10, 30, 12);
  const adapter = memory(); const store = createLocalStore(adapter, () => now);
  await store.draw(createDailyTarot);
  await store.saveJournal(entry('2026-11-29', 'tender', 'A past journal with no card.'));
  now = instant(); await store.draw(createDailyTarot);
  const data = await store.saveJournal(entry('2026-12-07'));
  const before = adapter.values.get(STORAGE_KEY);
  assert.deepEqual(historyDates(data, '2026-12-07'), ['2026-12-07', '2026-11-30', '2026-11-29']);
  assert.equal(reviewForDate(data, '2026-11-30', '2026-12-07').journal, undefined);
  assert.equal(reviewForDate(data, '2026-11-29', '2026-12-07').tarot, undefined);
  const linked = reviewForDate(data, '2026-12-07', '2026-12-07');
  assert.equal(linked.journal.tarotDate, linked.tarot.date);
  assert.equal(linked.journal.reflections[0].answer, 'A walk.');
  for (const date of ['2026-12-08', '2026-11-31', 'bad', '2026-12-02']) assert.equal(reviewForDate(data, date, '2026-12-07'), null);
  assert.equal(adapter.values.get(STORAGE_KEY), before);
});

test('shuffle can reach every other sound and never immediately repeats the current one', () => {
  for (let current = 0; current < 3; current++) {
    const choices = [0, 0.499, 0.5, 0.999, 1].map(value => randomOtherTrack(current, 3, () => value));
    assert.ok(choices.every(index => index >= 0 && index < 3 && index !== current));
    assert.deepEqual([...new Set(choices)].sort(), [0, 1, 2].filter(index => index !== current));
  }
  assert.equal(randomOtherTrack(0, 1), 0);
});

test('three original local audio files are distinct, valid 30-second WAV assets', async () => {
  const crypto = require('node:crypto'); const hashes = new Set();
  for (const name of ['quiet-orbit', 'moonlit-tide', 'dawn-drift']) {
    const wav = await fs.readFile(path.join(__dirname, '..', 'assets', 'audio', `${name}.wav`));
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    assert.equal(wav.readUInt16LE(20), 1);
    const duration = wav.readUInt32LE(40) / wav.readUInt32LE(28);
    assert.equal(duration, 30);
    hashes.add(crypto.createHash('sha256').update(wav).digest('hex'));
  }
  assert.equal(hashes.size, 3);
});
