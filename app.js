import { MU_STREAMS } from './data/knowledgeBase.js?v=2';
import {
  clearCampusData,
  DEFAULT_USER_DATA,
  loadCampusData,
  saveCampusData
} from './db/campusStore.js?v=2';
import { getDayName, getWelcomeResponse, processUserMessage } from './bot/buddyEngine.js?v=2';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MAX_CHAT_HISTORY = 60;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineMarkdown(escapedText) {
  return escapedText
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderSafeMessageHtml(text) {
  const lines = escapeHtml(text).split('\n');
  const html = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      html.push(listType === 'ol' ? '</ol>' : '</ul>');
      listType = null;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const bulletMatch = trimmed.match(/^[-•]\s+(.+)$/);
    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);

    if (bulletMatch) {
      if (listType !== 'ul') {
        closeList();
        html.push('<ul>');
        listType = 'ul';
      }
      html.push(`<li>${formatInlineMarkdown(bulletMatch[1])}</li>`);
    } else if (orderedMatch) {
      if (listType !== 'ol') {
        closeList();
        html.push('<ol>');
        listType = 'ol';
      }
      html.push(`<li>${formatInlineMarkdown(orderedMatch[2])}</li>`);
    } else {
      closeList();
      html.push(`<p>${formatInlineMarkdown(trimmed)}</p>`);
    }
  }

  closeList();
  return html.join('');
}

let appState = structuredClone(DEFAULT_USER_DATA);
appState.awaiting = null;

const chatMessagesEl = document.getElementById('chatMessages');
const quickRepliesBarEl = document.getElementById('quickRepliesBar');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const todayDateLabel = document.getElementById('todayDateLabel');

const sidebarEl = document.getElementById('sidebar');
const openSidebarBtn = document.getElementById('openSidebarBtn');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const sidebarTimetableList = document.getElementById('sidebarTimetableList');
const sidebarExamsList = document.getElementById('sidebarExamsList');
const sidebarStreamsList = document.getElementById('sidebarStreamsList');

const profileAvatarBadge = document.getElementById('profileAvatarBadge');
const profileNameDisplay = document.getElementById('profileNameDisplay');
const profileSubDisplay = document.getElementById('profileSubDisplay');
const dbStatusBadge = document.getElementById('dbStatusBadge');
const dbMetaNote = document.getElementById('dbMetaNote');

const profileModal = document.getElementById('profileModal');
const profileModalForm = document.getElementById('profileModalForm');
const timetableModal = document.getElementById('timetableModal');
const timetableFieldsContainer = document.getElementById('timetableFieldsContainer');
const timetableModalForm = document.getElementById('timetableModalForm');

async function persistState() {
  const saved = await saveCampusData({
    profile: appState.profile,
    timetable: appState.timetable,
    exams: appState.exams,
    events: appState.events,
    breakCount: appState.breakCount,
    chatHistory: (appState.chatHistory || []).slice(-MAX_CHAT_HISTORY)
  });
  appState.updatedAt = saved.updatedAt;
  renderDatabaseStatus();
}

function updateDateHeader() {
  const now = new Date();
  const formatted = now.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const streamTag = appState.profile?.faculty ? ` • ${appState.profile.faculty}` : ' • MU Campus Guide';
  todayDateLabel.textContent = `${formatted}${streamTag}`;
}

function renderProfileCard() {
  const p = appState.profile || {};
  const initials = p.name
    ? p.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : '👤';

  profileAvatarBadge.textContent = initials;
  profileAvatarBadge.style.background = p.avatarTone || '#2D6A4F';
  profileNameDisplay.textContent = p.name || 'Welcome, Student!';

  const subParts = [p.faculty, p.scheme, p.semester].filter(Boolean);
  profileSubDisplay.textContent =
    subParts.length > 0 ? subParts.join(' • ') : 'Tap Edit to save your MU branch';
  updateDateHeader();
}

function renderDatabaseStatus() {
  const examCount = (appState.exams || []).length;
  const ttDays = Object.keys(appState.timetable || {}).length;
  const msgCount = (appState.chatHistory || []).length;
  dbStatusBadge.textContent = appState.profile?.name ? 'Synced • Saved' : 'IndexedDB Ready';
  dbMetaNote.textContent =
    `Stored locally: ${ttDays} timetable day(s), ${examCount} exam(s), ${msgCount} saved message(s)` +
    (appState.updatedAt ? ` • Last saved ${new Date(appState.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : '.');
}

function renderSidebarTimetable() {
  const timetable = appState.timetable || {};
  const daysWithClasses = Object.keys(timetable).filter((d) => timetable[d]?.length > 0);
  const todayName = getDayName(new Date(), 0);

  if (daysWithClasses.length === 0) {
    sidebarTimetableList.innerHTML =
      '<div class="timetable-day-row"><span>No classes saved yet. Click <strong>+ Edit</strong> or tell BuddyBot your schedule!</span></div>';
    return;
  }

  sidebarTimetableList.innerHTML = daysWithClasses
    .map((day) => {
      const badge = day === todayName ? ' (Today)' : '';
      return `<div class="timetable-day-row"><strong>${escapeHtml(day + badge)}</strong><span>${escapeHtml(timetable[day].join(' • '))}</span></div>`;
    })
    .join('');
}

function renderSidebarExams() {
  const exams = appState.exams || [];
  if (exams.length === 0) {
    sidebarExamsList.innerHTML =
      '<div class="exam-row"><span>No upcoming exams added yet.</span></div>';
    return;
  }

  sidebarExamsList.innerHTML = exams
    .map(
      (exam, index) => `
      <div class="exam-row">
        <span><strong>${escapeHtml(exam.subject)}</strong> • ${escapeHtml(exam.date)}</span>
        <button class="exam-remove-btn" data-exam-index="${index}" aria-label="Remove exam">✕</button>
      </div>`
    )
    .join('');

  sidebarExamsList.querySelectorAll('.exam-remove-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.examIndex);
      appState.exams = (appState.exams || []).filter((_, i) => i !== idx);
      renderSidebarExams();
      await persistState();
    });
  });
}

function renderSidebarStreams() {
  sidebarStreamsList.innerHTML = MU_STREAMS.map(
    (stream) =>
      `<button class="chip-btn" data-bot-prompt="${escapeHtml(stream.label)}">${stream.emoji} ${escapeHtml(stream.label)}</button>`
  ).join('');
}

function attachBreakTimerWidget(bubbleEl) {
  const widget = document.createElement('div');
  widget.className = 'break-widget';
  widget.innerHTML = `
    <div>
      <div class="break-timer-readout">10s</div>
      <div class="break-timer-sub">Breathe in slowly...</div>
    </div>
    <button type="button" class="btn-primary">Start 10s Reset</button>
  `;

  const readoutEl = widget.querySelector('.break-timer-readout');
  const subEl = widget.querySelector('.break-timer-sub');
  const startBtn = widget.querySelector('button');
  let intervalId = null;

  startBtn.addEventListener('click', () => {
    if (intervalId) return;
    let remaining = 10;
    startBtn.disabled = true;
    startBtn.textContent = 'Relaxing...';

    const updateText = () => {
      readoutEl.textContent = `${remaining}s`;
      subEl.textContent = remaining > 6 ? 'Inhale deeply (4s)...' : 'Exhale slowly (6s)...';
    };
    updateText();

    intervalId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(intervalId);
        intervalId = null;
        readoutEl.textContent = 'Done! ✨';
        subEl.textContent = 'Refreshed and ready to roll!';
        startBtn.disabled = false;
        startBtn.textContent = 'Restart 10s';
      } else {
        updateText();
      }
    }, 1000);
  });

  bubbleEl.appendChild(widget);
}

function appendMessage(sender, payload, recordHistory = true) {
  const row = document.createElement('div');
  row.className = `message-row ${sender}`;

  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';

  if (sender === 'bot') {
    const img = document.createElement('img');
    img.src = 'assets/buddybot-logo.png';
    img.alt = 'BuddyBot';
    avatar.appendChild(img);
  } else {
    const firstInitial = appState.profile?.name?.trim()?.[0]?.toUpperCase() || 'You';
    avatar.textContent = firstInitial.length === 1 ? firstInitial : 'You';
    if (appState.profile?.avatarTone) {
      avatar.style.background = appState.profile.avatarTone;
    }
  }

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  if (sender === 'bot') {
    bubble.innerHTML = renderSafeMessageHtml(payload.text);
    if (payload.widget === 'break-timer') {
      attachBreakTimerWidget(bubble);
    }
  } else {
    bubble.textContent = payload;
  }

  row.appendChild(avatar);
  row.appendChild(bubble);
  chatMessagesEl.appendChild(row);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;

  if (recordHistory) {
    appState.chatHistory = [
      ...(appState.chatHistory || []),
      sender === 'bot'
        ? { sender: 'bot', text: payload.text, widget: payload.widget || null, quickReplies: payload.quickReplies || [] }
        : { sender: 'user', text: payload }
    ].slice(-MAX_CHAT_HISTORY);
  }
}

function renderQuickReplies(quickReplies = []) {
  quickRepliesBarEl.innerHTML = '';
  for (const item of quickReplies) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-reply-chip';
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      if (item.value === '__OPEN_TIMETABLE__') {
        openTimetableModal();
      } else if (item.value === '__OPEN_PROFILE__') {
        openProfileModal();
      } else {
        handleSend(item.value, item.label);
      }
    });
    quickRepliesBarEl.appendChild(btn);
  }
}

async function handleSend(rawText, displayLabel = null) {
  const text = (rawText || '').trim();
  if (!text) return;

  appendMessage('user', displayLabel || text, true);
  const botResponse = processUserMessage(text, appState, new Date());

  if (botResponse.stateUpdate) {
    appState = { ...appState, ...botResponse.stateUpdate };
    renderSidebarTimetable();
    renderSidebarExams();
  }

  appendMessage('bot', botResponse, true);
  renderQuickReplies(botResponse.quickReplies);
  await persistState();
}

function openProfileModal() {
  const p = appState.profile || {};
  document.getElementById('profNameInput').value = p.name || '';
  document.getElementById('profCollegeInput').value = p.college || '';
  document.getElementById('profFacultyInput').value = p.faculty || '';
  document.getElementById('profSchemeInput').value = p.scheme || 'NEP 2020';
  document.getElementById('profSemesterInput').value = p.semester || '';
  document.getElementById('profToneInput').value = p.avatarTone || '#2D6A4F';
  profileModal.classList.remove('hidden');
}

function closeProfileModal() {
  profileModal.classList.add('hidden');
}

function openTimetableModal() {
  const timetable = appState.timetable || {};
  timetableFieldsContainer.innerHTML = WEEK_DAYS.map((day) => {
    const existing = (timetable[day] || []).join(', ');
    return `
      <div class="day-field">
        <label for="tt-${day}">${day}</label>
        <input id="tt-${day}" name="${day}" type="text" value="${escapeHtml(existing)}" placeholder="e.g. 9am Python, 11am DBMS" />
      </div>
    `;
  }).join('');
  timetableModal.classList.remove('hidden');
}

function closeTimetableModal() {
  timetableModal.classList.add('hidden');
}

// Event Bindings
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = chatInput.value;
  chatInput.value = '';
  handleSend(value);
});

document.getElementById('resetChatBtn').addEventListener('click', () => {
  handleSend('menu', '🏠 Main Menu');
});

document.getElementById('breakShortcutBtn').addEventListener('click', () => {
  handleSend('5', '☕ 5. Take a 10-Sec Break');
});

document.getElementById('headerProfileBtn').addEventListener('click', openProfileModal);
document.getElementById('openProfileModalBtn').addEventListener('click', openProfileModal);
document.getElementById('closeProfileModalBtn').addEventListener('click', closeProfileModal);
document.getElementById('cancelProfileBtn').addEventListener('click', closeProfileModal);

profileModalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  appState.profile = {
    name: document.getElementById('profNameInput').value.trim(),
    college: document.getElementById('profCollegeInput').value.trim(),
    faculty: document.getElementById('profFacultyInput').value,
    scheme: document.getElementById('profSchemeInput').value,
    semester: document.getElementById('profSemesterInput').value.trim(),
    avatarTone: document.getElementById('profToneInput').value
  };
  renderProfileCard();
  closeProfileModal();

  const greeting = getWelcomeResponse(appState);
  appendMessage('bot', {
    text: `Profile saved in your Campus Database! 👤\n\n${greeting.text}`,
    quickReplies: greeting.quickReplies
  }, true);
  renderQuickReplies(greeting.quickReplies);
  await persistState();
});

openSidebarBtn.addEventListener('click', () => sidebarEl.classList.add('open'));
closeSidebarBtn.addEventListener('click', () => sidebarEl.classList.remove('open'));

document.querySelectorAll('.tab-btn').forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    tabBtn.classList.add('active');
    tabBtn.setAttribute('aria-selected', 'true');
    document.getElementById(`panel-${tabBtn.dataset.tab}`).classList.add('active');
  });
});

document.getElementById('openTimetableModalBtn').addEventListener('click', openTimetableModal);
document.getElementById('closeTimetableModalBtn').addEventListener('click', closeTimetableModal);

document.getElementById('fillSampleTimetableBtn').addEventListener('click', () => {
  const samples = {
    Monday: '9:00 AM Programming, 11:00 AM DBMS, 2:00 PM Practical Lab',
    Tuesday: '10:00 AM Statistics, 12:00 PM Operating Systems',
    Wednesday: '9:00 AM Data Structures, 11:00 AM IKS / Foundation Course',
    Thursday: '10:00 AM Networking, 1:00 PM Mini Project',
    Friday: '9:00 AM Machine Learning, 11:30 AM SEC Skill Lab',
    Saturday: '10:00 AM Guest Workshop / Club Activity'
  };
  WEEK_DAYS.forEach((day) => {
    const input = document.getElementById(`tt-${day}`);
    if (input) input.value = samples[day] || '';
  });
});

document.getElementById('clearTimetableBtn').addEventListener('click', () => {
  WEEK_DAYS.forEach((day) => {
    const input = document.getElementById(`tt-${day}`);
    if (input) input.value = '';
  });
});

timetableModalForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nextTimetable = {};
  WEEK_DAYS.forEach((day) => {
    const input = document.getElementById(`tt-${day}`);
    const items = (input?.value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length > 0) {
      nextTimetable[day] = items;
    }
  });

  appState.timetable = nextTimetable;
  appState.awaiting = null;
  renderSidebarTimetable();
  closeTimetableModal();

  const botResponse = processUserMessage('1', appState, new Date());
  appendMessage('bot', botResponse, true);
  renderQuickReplies(botResponse.quickReplies);
  await persistState();
});

document.getElementById('quickExamForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const subject = document.getElementById('examSubjectInput').value.trim();
  const date = document.getElementById('examDateInput').value.trim();
  if (!subject || !date) return;

  appState.exams = [...(appState.exams || []), { subject, date }];
  renderSidebarExams();
  document.getElementById('examSubjectInput').value = '';
  document.getElementById('examDateInput').value = '';
  await persistState();
});

document.getElementById('exportDataBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `helpingbuddy-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('importDataInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    appState = {
      ...structuredClone(DEFAULT_USER_DATA),
      ...parsed,
      awaiting: null
    };
    await persistState();
    renderAllViews();
  } catch {
    alert('Could not restore backup: invalid JSON file.');
  }
  e.target.value = '';
});

document.getElementById('clearAllDataBtn').addEventListener('click', async () => {
  if (!confirm('Reset your student profile, timetable, exams, and saved chat history?')) return;
  appState = await clearCampusData();
  appState.awaiting = null;
  renderAllViews();
});

sidebarEl.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-bot-prompt]');
  if (trigger) {
    sidebarEl.classList.remove('open');
    handleSend(trigger.dataset.botPrompt, trigger.textContent.trim());
  }
});

function renderAllViews() {
  renderProfileCard();
  renderSidebarTimetable();
  renderSidebarExams();
  renderSidebarStreams();
  renderDatabaseStatus();

  chatMessagesEl.innerHTML = '';
  if (appState.chatHistory && appState.chatHistory.length > 0) {
    for (const msg of appState.chatHistory) {
      appendMessage(msg.sender, msg.sender === 'bot' ? msg : msg.text, false);
    }
    const lastBot = [...appState.chatHistory].reverse().find((m) => m.sender === 'bot');
    renderQuickReplies(lastBot?.quickReplies || getWelcomeResponse(appState).quickReplies);
  } else {
    const welcome = getWelcomeResponse(appState);
    appendMessage('bot', welcome, true);
    renderQuickReplies(welcome.quickReplies);
    persistState();
  }
}

async function init() {
  appState = await loadCampusData();
  appState.awaiting = null;
  renderAllViews();
}

init();
