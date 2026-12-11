import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDayName,
  getWelcomeResponse,
  parseTimetableInput,
  processUserMessage
} from '../bot/buddyEngine.js';

const FIXED_FRIDAY = new Date('2026-12-11T13:00:00+05:30'); // Friday

test('Welcome protocol returns all 5 quick options on greeting', () => {
  for (const greeting of ['Hi', 'Hello', 'Start', 'menu']) {
    const res = processUserMessage(greeting, {}, FIXED_FRIDAY);
    assert.match(res.text, /BuddyBot/i);
    assert.match(res.text, /1\. Daily Timetable/);
    assert.match(res.text, /2\. Exams & Syllabus/);
    assert.match(res.text, /3\. Study Notes/);
    assert.match(res.text, /4\. Campus Events/);
    assert.match(res.text, /5\. Take a 10-Sec Break/);
    assert.ok(res.quickReplies.length >= 5);
  }
});

test('Daily Timetable prompts user when empty and parses user-shared schedule', () => {
  const initial = processUserMessage('1', {}, FIXED_FRIDAY);
  assert.equal(initial.stateUpdate.awaiting, 'timetable');
  assert.match(initial.text, /drop your classes/i);

  const shared = processUserMessage(
    'Fri: 9am Python, 11am DBMS; Sat: 10am Statistics',
    { awaiting: 'timetable', timetable: {} },
    FIXED_FRIDAY
  );
  assert.deepEqual(shared.stateUpdate.timetable.Friday, ['9am Python', '11am DBMS']);
  assert.deepEqual(shared.stateUpdate.timetable.Saturday, ['10am Statistics']);
  assert.match(shared.text, /tomorrow's schedule/i);

  const tomorrow = processUserMessage(
    'tomorrow schedule',
    { timetable: shared.stateUpdate.timetable },
    FIXED_FRIDAY
  );
  assert.match(tomorrow.text, /Saturday \(Tomorrow\)/);
  assert.match(tomorrow.text, /10am Statistics/);
});

test('parseTimetableInput handles Today and Tomorrow aliases', () => {
  const parsed = parseTimetableInput('Today: 10am Maths, 2pm Lab\nTomorrow: 9am Physics', FIXED_FRIDAY);
  assert.equal(getDayName(FIXED_FRIDAY, 0), 'Friday');
  assert.deepEqual(parsed.Friday, ['10am Maths', '2pm Lab']);
  assert.deepEqual(parsed.Saturday, ['9am Physics']);
});

test('Exams & Syllabus covers MU CBCS/Rev-2019, NEP 2020, faculties, and PDF steps', () => {
  const overview = processUserMessage('2', {}, FIXED_FRIDAY);
  assert.match(overview.text, /mu\.ac\.in/);
  assert.match(overview.text, /NEP 2020/);

  const eng = processUserMessage('Engineering & Tech', {}, FIXED_FRIDAY);
  assert.match(eng.text, /Rev-2019 'C' Scheme/);
  assert.match(eng.text, /80 Marks End Semester Exam/);

  const law = processUserMessage('Law syllabus', {}, FIXED_FRIDAY);
  assert.match(law.text, /LL\.B\./);
  assert.match(law.text, /BNS, BNSS, BSA/);

  const pdf = processUserMessage('mu syllabus pdf', {}, FIXED_FRIDAY);
  assert.match(pdf.text, /Academics/);
  assert.match(pdf.text, /NEP 2020 Syllabus/);
});

test('Study Notes asks for subject and returns notes with resource links', () => {
  const prompt = processUserMessage('3', {}, FIXED_FRIDAY);
  assert.equal(prompt.stateUpdate.awaiting, 'notes');
  assert.match(prompt.text, /Programming/);

  const dbms = processUserMessage('Database Management', { awaiting: 'notes' }, FIXED_FRIDAY);
  assert.match(dbms.text, /BCNF/);
  assert.match(dbms.text, /https:\/\/sqlbolt\.com/);
});

test('Campus Events lists events with date, time, venue and provides registration links', () => {
  const eventsRes = processUserMessage('4', {}, FIXED_FRIDAY);
  assert.match(eventsRes.text, /MU TechSpark Hackathon 2026/);
  assert.match(eventsRes.text, /registration link/i);

  const regRes = processUserMessage('registration links', {}, FIXED_FRIDAY);
  assert.match(regRes.text, /https:\/\/mu\.ac\.in/);
});

test('Take a 10-Sec Break triggers on Option 5 or tired/stressed keywords', () => {
  const opt5 = processUserMessage('5', {}, FIXED_FRIDAY);
  assert.equal(opt5.widget, 'break-timer');
  assert.equal(opt5.stateUpdate.breakCount, 1);

  const tired = processUserMessage('I am really tired', { breakCount: 1 }, FIXED_FRIDAY);
  assert.equal(tired.widget, 'break-timer');
  assert.equal(tired.stateUpdate.breakCount, 2);
});

test('getWelcomeResponse exports clean menu and personalizes greeting when profile is set', () => {
  const welcome = getWelcomeResponse();
  assert.equal(welcome.quickReplies.length, 6);

  const personalized = getWelcomeResponse({
    profile: { name: 'Aarav Sharma', faculty: 'Engineering & Tech', scheme: 'NEP 2020', semester: 'Sem 3' }
  });
  assert.match(personalized.text, /Hey Aarav!/);
  assert.match(personalized.text, /Engineering & Tech • NEP 2020 • Sem 3/);
  assert.equal(personalized.quickReplies.length, 5);
});

test('Profile workflow displays saved profile or prompts to set one up', () => {
  const emptyProfile = processUserMessage('my profile', {}, FIXED_FRIDAY);
  assert.match(emptyProfile.text, /Open Profile/);

  const savedProfile = processUserMessage(
    'my profile',
    { profile: { name: 'Riya', college: 'MU', faculty: 'Science & IT', scheme: 'NEP 2020', semester: 'Sem 2' } },
    FIXED_FRIDAY
  );
  assert.match(savedProfile.text, /Riya/);
  assert.match(savedProfile.text, /Science & IT/);
});
