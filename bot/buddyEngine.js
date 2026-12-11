import {
  BREAK_BOOSTS,
  BREAK_JOKES,
  DEFAULT_CAMPUS_EVENTS,
  MU_STREAMS,
  MU_SYLLABUS_STEPS,
  QUICK_MENU_OPTIONS,
  STUDY_NOTES_CATALOG,
  STUDY_TIPS
} from '../data/knowledgeBase.js?v=2';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_ALIASES = {
  sun: 'Sunday',
  sunday: 'Sunday',
  mon: 'Monday',
  monday: 'Monday',
  tue: 'Tuesday',
  tues: 'Tuesday',
  tuesday: 'Tuesday',
  wed: 'Wednesday',
  weds: 'Wednesday',
  wednesday: 'Wednesday',
  thu: 'Thursday',
  thur: 'Thursday',
  thurs: 'Thursday',
  thursday: 'Thursday',
  fri: 'Friday',
  friday: 'Friday',
  sat: 'Saturday',
  saturday: 'Saturday'
};

const MAIN_MENU_QUICK_REPLIES = QUICK_MENU_OPTIONS.map((opt) => ({
  label: `${opt.emoji} ${opt.label}`,
  value: opt.prompt
}));

function pickItem(list, seed = 0) {
  return list[Math.abs(seed) % list.length];
}

export function getDayName(date = new Date(), offsetDays = 0) {
  const target = new Date(date);
  target.setDate(target.getDate() + offsetDays);
  return DAY_NAMES[target.getDay()];
}

/**
 * Parses free-text timetables such as:
 * "Mon: 9am Python, 11am DBMS; Tue: 10am Statistics"
 * or "Today: 10:00 AM Maths, 2:00 PM Lab"
 */
export function parseTimetableInput(rawText, now = new Date()) {
  const text = (rawText || '').trim();
  if (!text) return null;

  const schedule = {};
  const todayName = getDayName(now, 0);
  const tomorrowName = getDayName(now, 1);

  const segments = text
    .split(/[\n;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const segment of segments) {
    const dayMatch = segment.match(
      /^(today|tomorrow|sun(?:day)?|mon(?:day)?|tue(?:s|sday)?|wed(?:nesday|s)?|thu(?:rs|rsday|r)?|fri(?:day)?|sat(?:urday)?)\s*[:\-–]\s*(.+)$/i
    );

    if (dayMatch) {
      const rawDay = dayMatch[1].toLowerCase();
      const dayKey =
        rawDay === 'today'
          ? todayName
          : rawDay === 'tomorrow'
            ? tomorrowName
            : DAY_ALIASES[rawDay];

      const items = dayMatch[2]
        .split(/[,|]+/)
        .map((item) => item.trim())
        .filter(Boolean);

      if (dayKey && items.length > 0) {
        schedule[dayKey] = [...(schedule[dayKey] || []), ...items];
      }
    }
  }

  if (Object.keys(schedule).length === 0 && (/\d/.test(text) || text.includes(','))) {
    const items = text
      .split(/[,|]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (items.length > 0) {
      schedule[todayName] = items;
    }
  }

  return Object.keys(schedule).length > 0 ? schedule : null;
}

function buildScheduleGuidance(dayName, classes) {
  if (!classes || classes.length === 0) {
    return {
      bullets: [`No lectures saved for **${dayName}** yet — looks like a clean window for catch-up or rest!`],
      tip: 'Drop your schedule anytime like `Mon: 9am Python, 11am DBMS` and I will keep track of it.'
    };
  }

  const bullets = classes.map((entry) => `- ${entry}`);
  const tip =
    classes.length >= 4
      ? 'Full day ahead! Keep a water bottle handy and grab a 10-minute walk between blocks.'
      : 'Nice balanced day—pair one focused 45-minute study block right after lectures while it is fresh.';

  return { bullets, tip };
}

export function getWelcomeResponse(state = {}) {
  const profile = state.profile || {};
  const firstName = profile.name ? profile.name.trim().split(/\s+/)[0] : '';
  const greetingPrefix = firstName ? `Hey ${firstName}!` : 'Hey there!';
  const profileNote =
    profile.faculty || profile.scheme || profile.semester
      ? ` I have your profile set to **${[profile.faculty, profile.scheme, profile.semester].filter(Boolean).join(' • ')}**.`
      : '';

  const menuLines = QUICK_MENU_OPTIONS.map(
    (opt) => `- ${opt.emoji} **${opt.label}** (${opt.hint})`
  ).join('\n');

  const quickReplies = [
    ...MAIN_MENU_QUICK_REPLIES,
    ...(firstName ? [] : [{ label: '👤 Set Up Profile', value: '__OPEN_PROFILE__' }])
  ];

  return {
    text:
      `${greetingPrefix} 👋 I'm **BuddyBot**, your campus senior & study companion.${profileNote}\n` +
      `Tell me what you need today and I'll keep things light and sorted.\n\n` +
      `Pick one to jump right in:\n${menuLines}`,
    quickReplies,
    stateUpdate: { awaiting: null }
  };
}

function handleProfileWorkflow(state) {
  const p = state.profile || {};
  if (!p.name && !p.college && !p.faculty) {
    return {
      text:
        `Let's set up your **Student Profile** so I can remember your branch, scheme, and timetable! 👤\n` +
        `Tap **Open Profile** below to save your name, college, MU faculty, and semester in your database.`,
      quickReplies: [
        { label: '👤 Open Profile Editor', value: '__OPEN_PROFILE__' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  return {
    text:
      `Here's your saved **Student Profile** 👤:\n` +
      `- **Name:** ${p.name || 'Not set'}\n` +
      `- **College:** ${p.college || 'Not set'}\n` +
      `- **Faculty & Scheme:** ${[p.faculty || 'Not set', p.scheme || 'NEP 2020'].join(' • ')}\n` +
      `- **Semester / Year:** ${p.semester || 'Not set'}\n\n` +
      `Want to update your details or head back to the **Main Menu**?`,
    quickReplies: [
      { label: '✏️ Edit Profile', value: '__OPEN_PROFILE__' },
      { label: '📝 My Faculty Syllabus', value: p.faculty || '2' },
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: null }
  };
}

function handleTimetableWorkflow(input, state, now) {
  const lower = input.toLowerCase();
  const timetable = state.timetable || {};
  const hasAnySaved = Object.keys(timetable).length > 0;
  const todayName = getDayName(now, 0);
  const tomorrowName = getDayName(now, 1);

  if (/\btomorrow\b/.test(lower) && !/tomorrow\s*[:\-–]/i.test(input)) {
    const classes = timetable[tomorrowName];
    if (!hasAnySaved) {
      return {
        text:
          `I don't have your timetable saved yet! 📅 Share your classes (like \`${tomorrowName}: 9am Python, 11am DBMS\`) or open the **Timetable Editor**.`,
        quickReplies: [
          { label: '📅 Open Timetable Editor', value: '__OPEN_TIMETABLE__' },
          { label: '🏠 Main Menu', value: 'menu' }
        ],
        stateUpdate: { awaiting: 'timetable' }
      };
    }

    const { bullets, tip } = buildScheduleGuidance(tomorrowName, classes);
    return {
      text:
        `Here's your **${tomorrowName} (Tomorrow)** schedule:\n` +
        `${bullets.join('\n')}\n\n💡 *Senior tip:* ${tip}\n\nWant to check **today's schedule** or head back to the **Main Menu**?`,
      quickReplies: [
        { label: `📅 Today (${todayName})`, value: 'today schedule' },
        { label: '✏️ Update Timetable', value: '__OPEN_TIMETABLE__' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  const parsed = parseTimetableInput(input, now);
  if (parsed && (state.awaiting === 'timetable' || /[:\-–]/.test(input) || /\b\d{1,2}\s*(am|pm)\b/i.test(input))) {
    const merged = { ...timetable, ...parsed };
    const updatedDays = Object.keys(parsed);
    const previewDay = merged[todayName] ? todayName : updatedDays[0];
    const { bullets, tip } = buildScheduleGuidance(previewDay, merged[previewDay]);

    return {
      text:
        `Saved your schedule for **${updatedDays.join(', ')}** in your campus database! 📅\n` +
        `Here is your **${previewDay}** plan:\n${bullets.join('\n')}\n\n💡 *Senior tip:* ${tip}\n\nWant to check **tomorrow's schedule** or go back to the **Main Menu**?`,
      quickReplies: [
        { label: `📅 Tomorrow (${tomorrowName})`, value: 'tomorrow schedule' },
        { label: '📅 View Full Timetable', value: '__OPEN_TIMETABLE__' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null, timetable: merged }
    };
  }

  const mentionedDay = Object.keys(DAY_ALIASES).find((alias) =>
    new RegExp(`\\b${alias}\\b`, 'i').test(lower)
  );
  if (mentionedDay && hasAnySaved) {
    const targetDay = DAY_ALIASES[mentionedDay];
    const { bullets, tip } = buildScheduleGuidance(targetDay, timetable[targetDay]);
    return {
      text:
        `Here's your **${targetDay}** schedule:\n${bullets.join('\n')}\n\n💡 *Senior tip:* ${tip}\n\nWould you like to check **tomorrow's schedule** or return to the **Main Menu**?`,
      quickReplies: [
        { label: `📅 Tomorrow (${tomorrowName})`, value: 'tomorrow schedule' },
        { label: '✏️ Update Timetable', value: '__OPEN_TIMETABLE__' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  if (hasAnySaved) {
    const { bullets, tip } = buildScheduleGuidance(todayName, timetable[todayName]);
    return {
      text:
        `Here's your **${todayName} (Today)** schedule:\n${bullets.join('\n')}\n\n💡 *Senior tip:* ${tip}\n\nWant to check **tomorrow's schedule** or return to the **Main Menu**?`,
      quickReplies: [
        { label: `📅 Tomorrow (${tomorrowName})`, value: 'tomorrow schedule' },
        { label: '✏️ Update Timetable', value: '__OPEN_TIMETABLE__' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  return {
    text:
      `Your daily timetable depends on your batch—drop your classes and I'll keep them saved for you! 📅\n` +
      `Reply like: \`${todayName}: 9am Python, 11am DBMS; ${tomorrowName}: 10am Statistics\` or open the **Timetable Editor**.`,
    quickReplies: [
      { label: '📅 Open Timetable Editor', value: '__OPEN_TIMETABLE__' },
      { label: '✨ Load Sample Schedule', value: `${todayName}: 9:00 AM Programming, 11:00 AM DBMS, 2:00 PM Statistics; ${tomorrowName}: 10:00 AM Engineering Maths, 1:00 PM Practical Lab` },
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: 'timetable' }
  };
}

function handleExamsSyllabusWorkflow(input, state) {
  const lower = input.toLowerCase();
  const profile = state.profile || {};

  const examMatch = input.match(/^exam\s*[:\-–]\s*(.+?)\s+(?:on|@)\s+(.+)$/i);
  if (examMatch) {
    const newExam = { subject: examMatch[1].trim(), date: examMatch[2].trim() };
    const exams = [...(state.exams || []), newExam];
    return {
      text:
        `Added **${newExam.subject}** on **${newExam.date}** to your exam tracker! 📝\n` +
        `💡 *Study tip:* ${pickItem(STUDY_TIPS, exams.length)}\n\nNeed **Study Notes** for ${newExam.subject} next, or back to the **Main Menu**?`,
      quickReplies: [
        { label: '📚 Study Notes', value: '3' },
        { label: '📝 MU Syllabus Guide', value: '2' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null, exams }
    };
  }

  if (/\b(download|pdf|link|portal|mu\.ac\.in)\b/.test(lower)) {
    return {
      text:
        `Here's how to grab your official **Mumbai University Syllabus PDF**: 📝\n` +
        MU_SYLLABUS_STEPS.map((s, idx) => `${idx + 1}. ${s}`).join('\n') +
        `\n\n💡 *Study tip:* ${pickItem(STUDY_TIPS, 0)}\nWant **Study Notes** next or pick a faculty below?`,
      quickReplies: [
        ...MU_STREAMS.slice(0, 3).map((s) => ({ label: `${s.emoji} ${s.label}`, value: s.label })),
        { label: '📚 Study Notes', value: '3' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  if (/\b(difference|compare|previous|vs|nep|cbcs|credit|exit|entry)\b/.test(lower) && !MU_STREAMS.some((s) => s.keywords.some((k) => lower.includes(k)))) {
    return {
      text:
        `Here's the quick breakdown of **MU Previous (CBCS / Rev-2019) vs. New (NEP 2020)**: 📝\n` +
        `- **Previous (CBCS / Rev-2019 'C' Scheme):** 3-yr UG (120 credits) or 4-yr Engineering, Foundation Course (FC), limited cross-faculty choice (TY/BE & KT students).\n` +
        `- **New (NEP 2020):** 3-yr UG or 4-yr Honours/Research with Multiple Entry/Exit (Cert → Diploma → Degree → Honours) + Major, Minor, OE, VSC/SEC, IKS, CEP, OJT.\n\n` +
        `Which faculty are you in, or would you like **Study Notes** next?`,
      quickReplies: [
        ...MU_STREAMS.map((s) => ({ label: `${s.emoji} ${s.label}`, value: s.label })),
        { label: '📚 Study Notes', value: '3' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  const matchedStream = MU_STREAMS.find((stream) =>
    stream.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
  );

  if (matchedStream) {
    const prevSummary = matchedStream.previous.join(' ');
    const nepSummary = matchedStream.nep.join(' ');
    return {
      text:
        `${matchedStream.emoji} **MU ${matchedStream.label} (${matchedStream.programmes}):**\n` +
        `- **Previous (CBCS / Rev-2019):** ${prevSummary}\n` +
        `- **New (NEP 2020):** ${nepSummary}\n` +
        `- **Official PDF:** Visit [mu.ac.in](https://mu.ac.in) → Academics → Syllabus.\n\n` +
        `💡 *Study tip:* ${pickItem(STUDY_TIPS, matchedStream.label.length)}\nWant **Study Notes** next or check another faculty?`,
      quickReplies: [
        { label: '📚 Study Notes', value: '3' },
        { label: '📥 Official PDF Steps', value: 'mu syllabus pdf' },
        { label: '⚖️ CBCS vs NEP', value: 'compare cbcs vs nep' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  const savedExamsText =
    state.exams && state.exams.length > 0
      ? `\n**Your Saved Exam Dates:**\n${state.exams.map((e) => `- ${e.subject}: **${e.date}**`).join('\n')}\n`
      : `\n*Tip:* Save an exam date anytime by typing \`Exam: DBMS on 20 Dec\`.\n`;

  const profileLine = profile.faculty
    ? `- **Your Profile Track:** ${profile.faculty} (${profile.scheme || 'NEP 2020'})\n`
    : '';

  return {
    text:
      `Here's your **MU Exams & Syllabus Hub** (CBCS / Rev-2019 & NEP 2020): 📝\n` +
      profileLine +
      `- **Official Syllabus PDFs:** [mu.ac.in](https://mu.ac.in) → Academics → Syllabus → *NEP 2020* or *CBCS / Rev-2019 'C' Scheme*.\n` +
      `- **NEP 2020 Highlights:** Flexible 3-yr / 4-yr Honours with Major, Minor, OE, VSC/SEC, IKS & OJT.` +
      savedExamsText +
      `\nPick your faculty below for exact syllabus details, or jump to **Study Notes**!`,
    quickReplies: [
      ...MU_STREAMS.map((s) => ({ label: `${s.emoji} ${s.label}`, value: s.label })),
      { label: '⚖️ CBCS vs NEP', value: 'compare cbcs vs nep' },
      { label: '📚 Study Notes', value: '3' },
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: null }
  };
}

function handleStudyNotesWorkflow(input) {
  const lower = input.toLowerCase();
  const matchedNote = STUDY_NOTES_CATALOG.find((item) =>
    item.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
  );

  if (matchedNote) {
    const links = matchedNote.resources
      .map((r) => `[${r.label}](${r.url})`)
      .join(' • ');
    return {
      text:
        `${matchedNote.emoji} **${matchedNote.title} — Quick Notes**\n` +
        `${matchedNote.summary}\n` +
        matchedNote.topics.map((t) => `- ${t}`).join('\n') +
        `\n- **Resources:** ${links}\n\nWant notes for another subject or head back to the **Main Menu**?`,
      quickReplies: [
        ...STUDY_NOTES_CATALOG.filter((n) => n.id !== matchedNote.id)
          .slice(0, 3)
          .map((n) => ({ label: `${n.emoji} ${n.title.split(' ')[0]}`, value: n.title })),
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  return {
    text:
      `Let's get you geared up! 📚 Which subject do you need **Study Notes** for?\n` +
      STUDY_NOTES_CATALOG.map((n) => `- ${n.emoji} **${n.title}**`).join('\n') +
      `\n\nTap a subject below or type its name!`,
    quickReplies: [
      ...STUDY_NOTES_CATALOG.map((n) => ({
        label: `${n.emoji} ${n.title.split('(')[0].trim()}`,
        value: n.title
      })),
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: 'notes' }
  };
}

function handleCampusEventsWorkflow(input, state) {
  const lower = input.toLowerCase();
  const events = state.events && state.events.length > 0 ? state.events : DEFAULT_CAMPUS_EVENTS;

  if (/\b(register|registration|link|links|apply|rsvp)\b/.test(lower)) {
    const lines = events.map(
      (ev) => `- **${ev.name}** (${ev.date}): [Register / Info](${ev.registrationUrl})`
    );
    return {
      text:
        `Here are the registration links for upcoming **Campus Events**: 🎉\n` +
        `${lines.join('\n')}\n\nWould you like to explore another option from the **Main Menu**?`,
      quickReplies: [
        { label: '🎉 Back to Events List', value: '4' },
        { label: '🏠 Main Menu', value: 'menu' }
      ],
      stateUpdate: { awaiting: null }
    };
  }

  const addMatch = input.match(/^event\s*[:\-–]\s*(.+)$/i);
  if (addMatch) {
    const parts = addMatch[1].split('|').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const newEvent = {
        id: `ev-${Date.now()}`,
        name: parts[0],
        category: 'Campus',
        date: parts[1] || 'TBA',
        time: parts[2] || 'TBA',
        venue: parts[3] || 'Campus Main Block',
        registrationUrl: parts[4] || 'https://mu.ac.in',
        isSample: false
      };
      const updatedEvents = [newEvent, ...events];
      return {
        text:
          `Added **${newEvent.name}** to your Campus Events list! 🎉\n` +
          `- **Date & Time:** ${newEvent.date} • ${newEvent.time}\n` +
          `- **Venue:** ${newEvent.venue}\n\nWant the **registration link** or explore another option?`,
        quickReplies: [
          { label: '🔗 Get Registration Links', value: 'registration links' },
          { label: '🏠 Main Menu', value: 'menu' }
        ],
        stateUpdate: { awaiting: null, events: updatedEvents }
      };
    }
  }

  const eventLines = events.map(
    (ev) =>
      `- **${ev.name}** *(${ev.category})*\n  📆 ${ev.date} • ⏰ ${ev.time} • 📍 ${ev.venue}`
  );

  return {
    text:
      `Here's what's coming up on campus (sample listings — add yours via \`Event: Name | Date | Time | Venue\`): 🎉\n` +
      `${eventLines.join('\n')}\n\nWant the **registration link** for these, or would you like to explore another option?`,
    quickReplies: [
      { label: '🔗 Registration Links', value: 'registration links' },
      { label: '☕ Take a 10-Sec Break', value: '5' },
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: null }
  };
}

function handleBreakWorkflow(input, state) {
  const lower = input.toLowerCase();
  const count = (state.breakCount || 0) + 1;

  const isJokeRequest = /\bjoke\b/.test(lower);
  const isBoostRequest = /\b(boost|motivat|encourage)\b/.test(lower);

  let message;
  if (isJokeRequest) {
    message = pickItem(BREAK_JOKES, count);
  } else if (isBoostRequest) {
    message = pickItem(BREAK_BOOSTS, count);
  } else {
    message = count % 2 === 1 ? pickItem(BREAK_JOKES, count) : pickItem(BREAK_BOOSTS, count);
  }

  return {
    text:
      `Time for a quick **10-Second Break**! ☕\n` +
      `${message}\n\nHit start on the 10-second reset below—inhale for 4s, exhale for 6s. Ready for another boost or back to studying?`,
    widget: 'break-timer',
    quickReplies: [
      { label: '😄 Another Joke', value: 'tell me a joke' },
      { label: '💪 Motivational Boost', value: 'motivational boost' },
      { label: '🏠 Main Menu', value: 'menu' }
    ],
    stateUpdate: { awaiting: null, breakCount: count }
  };
}

/**
 * Main BuddyBot response dispatcher.
 * @param {string} rawInput
 * @param {object} state - { awaiting, profile, timetable, exams, events, breakCount }
 * @param {Date} now
 */
export function processUserMessage(rawInput, state = {}, now = new Date()) {
  const input = (rawInput || '').trim();
  const lower = input.toLowerCase();

  if (!input) {
    return getWelcomeResponse(state);
  }

  if (/^(hi+|hello+|hey+|start|menu|main menu|restart|home)\b/i.test(lower)) {
    return getWelcomeResponse(state);
  }

  if (/\b(my profile|profile|edit profile|setup profile)\b/i.test(lower)) {
    return handleProfileWorkflow(state);
  }

  if (state.awaiting === 'timetable' && parseTimetableInput(input, now)) {
    return handleTimetableWorkflow(input, state, now);
  }

  if (state.awaiting === 'notes') {
    const noteMatch = STUDY_NOTES_CATALOG.some((n) =>
      n.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
    );
    if (noteMatch) {
      return handleStudyNotesWorkflow(input);
    }
  }

  if (lower === '1' || /\b(timetable|schedule|classes|lecture|lectures|today's classes|tomorrow)\b/i.test(lower)) {
    return handleTimetableWorkflow(input, state, now);
  }

  const hasExplicitExamKeyword = /\b(exam|exams|syllabus|nep|cbcs|rev-2019|rev-2016|c scheme|mu\.ac\.in|kt)\b/i.test(lower);
  const matchesStudyNote = STUDY_NOTES_CATALOG.some((n) =>
    n.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
  );

  if (
    lower === '3' ||
    /\b(notes|study notes|study material|materials|resources)\b/i.test(lower) ||
    (matchesStudyNote && !hasExplicitExamKeyword)
  ) {
    return handleStudyNotesWorkflow(input);
  }

  if (
    lower === '2' ||
    hasExplicitExamKeyword ||
    /^exam\s*[:\-–]/i.test(input) ||
    MU_STREAMS.some((s) => s.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)))
  ) {
    return handleExamsSyllabusWorkflow(input, state);
  }

  if (
    lower === '4' ||
    /\b(event|events|fest|fests|workshop|workshops|hackathon|hackathons|club|clubs|registration)\b/i.test(lower) ||
    /^event\s*[:\-–]/i.test(input)
  ) {
    return handleCampusEventsWorkflow(input, state);
  }

  if (
    lower === '5' ||
    /\b(break|tired|stressed|stress|exhausted|bored|sleepy|joke|motivat|burnout|overwhelmed|sad)\b/i.test(lower)
  ) {
    return handleBreakWorkflow(input, state);
  }

  if (state.awaiting === 'timetable') {
    return handleTimetableWorkflow(input, state, now);
  }

  if (state.awaiting === 'notes') {
    return handleStudyNotesWorkflow(input);
  }

  return {
    text:
      `I'm right here to help! 😊 Try one of the 5 quick options below, or ask me about **MU Syllabus (CBCS / NEP 2020)**, **Study Notes**, your **Profile**, or your **Timetable**.`,
    quickReplies: MAIN_MENU_QUICK_REPLIES,
    stateUpdate: { awaiting: null }
  };
}
