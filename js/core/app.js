import { LESSONS, getAllExercises, getExerciseById } from '../data/lessons.js';
import { highlightJava } from './highlighter.js';
import { t, localizeLesson, localizeExercise } from './i18n.js';
import {
  EXAM_DEFAULT_COUNT,
  EXAM_DEFAULT_SECONDS,
  pickExamQuestions,
  formatTimer,
  summarizeExamResults,
} from './exam.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import {
  isCloudConfigured,
  loadSession,
  saveSession,
  clearSession,
  signUp,
  signIn,
  signOut,
  fetchUserProgress,
  pushUserProgress,
  mergeProgressStates,
} from './cloud.js';
import {
  loadState,
  saveState,
  recordAttempt,
  recordExamResult,
  getLevel,
  isLessonComplete,
  resetState,
  exportState,
  parseImportedState,
  computeAchievements,
} from './progress.js';

const cloudConfig = { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY };
const storage = typeof window !== 'undefined' ? window.localStorage : null;

let progress = loadState(storage);
let session = loadSession(storage);
let syncTimerId = null;
let ui = {
  mode: 'lesson', // 'lesson' | 'practice' | 'review' | 'exam-intro' | 'exam-run' | 'exam-result'
  lessonIndex: 0,
  exerciseIndex: 0,
  reviewIndex: 0,
  selectedOption: null,
  answered: false,
  lastWasCorrect: false,
  searchQuery: '',
  examQuestions: [],
  examIndex: 0,
  examAnswers: [],
  examTimeLeft: EXAM_DEFAULT_SECONDS,
  examTimerId: null,
  examSummary: null,
  authTab: 'login', // 'login' | 'register'
  authError: '',
  authNotice: '',
  authBusy: false,
  syncState: 'idle', // 'idle' | 'syncing' | 'ok' | 'error'
};

const els = {
  workspace: document.getElementById('workspace'),
  lessonList: document.getElementById('lessonList'),
  lessonSearch: document.getElementById('lessonSearch'),
  sidebarTitle: document.getElementById('sidebarTitle'),
  overallProgress: document.getElementById('overallProgress'),
  shortcutHint: document.getElementById('shortcutHint'),
  levelLabel: document.getElementById('levelLabel'),
  xpValue: document.getElementById('xpValue'),
  xpFill: document.getElementById('xpFill'),
  streakValue: document.getElementById('streakValue'),
  weakCount: document.getElementById('weakCount'),
  weakSpotsBtn: document.getElementById('weakSpotsBtn'),
  weakSpotsLabel: document.getElementById('weakSpotsLabel'),
  examBtn: document.getElementById('examBtn'),
  examBtnLabel: document.getElementById('examBtnLabel'),
  statsBtn: document.getElementById('statsBtn'),
  statsBtnLabel: document.getElementById('statsBtnLabel'),
  langToggle: document.getElementById('langToggle'),
  themeToggle: document.getElementById('themeToggle'),
  resetBtn: document.getElementById('resetBtn'),
  menuToggle: document.getElementById('menuToggle'),
  sidebar: document.getElementById('sidebar'),
  brandHome: document.getElementById('brandHome'),
  toast: document.getElementById('toast'),
  statsModal: document.getElementById('statsModal'),
  statsModalTitle: document.getElementById('statsModalTitle'),
  statsModalBody: document.getElementById('statsModalBody'),
  closeStatsBtn: document.getElementById('closeStatsBtn'),
  statsDoneBtn: document.getElementById('statsDoneBtn'),
  exportBtn: document.getElementById('exportBtn'),
  importBtnLabel: document.getElementById('importBtnLabel'),
  importInput: document.getElementById('importInput'),
  accountBtn: document.getElementById('accountBtn'),
  accountBtnLabel: document.getElementById('accountBtnLabel'),
  accountDot: document.getElementById('accountDot'),
  authModal: document.getElementById('authModal'),
  authModalTitle: document.getElementById('authModalTitle'),
  authModalBody: document.getElementById('authModalBody'),
  closeAuthBtn: document.getElementById('closeAuthBtn'),
};

function persistProgress() {
  saveState(progress, storage);
  scheduleCloudSync();
}

function scheduleCloudSync() {
  if (!session || !isCloudConfigured(cloudConfig)) return;
  clearTimeout(syncTimerId);
  ui.syncState = 'syncing';
  syncTimerId = setTimeout(async () => {
    try {
      await pushUserProgress(cloudConfig, session, progress);
      ui.syncState = 'ok';
    } catch (err) {
      ui.syncState = 'error';
      if (err && err.status === 401) {
        session = null;
        clearSession(storage);
        renderAccountButton();
      }
    }
    if (!els.authModal.hidden) {
      renderAuthModalBody();
    }
  }, 500);
}

async function syncFromCloudAndMerge() {
  if (!session || !isCloudConfigured(cloudConfig)) return;
  ui.syncState = 'syncing';
  if (!els.authModal.hidden) renderAuthModalBody();
  try {
    const cloudState = await fetchUserProgress(cloudConfig, session);
    progress = mergeProgressStates(progress, cloudState);
    saveState(progress, storage);
    await pushUserProgress(cloudConfig, session, progress);
    ui.syncState = 'ok';
    render();
  } catch (err) {
    ui.syncState = 'error';
    if (err && err.status === 401) {
      session = null;
      clearSession(storage);
      renderAccountButton();
    }
  }
  if (!els.authModal.hidden) renderAuthModalBody();
}

function renderAccountButton() {
  const lang = getLang();
  const isSignedIn = Boolean(session?.user?.email);
  els.accountDot.classList.toggle('is-online', isSignedIn);
  if (isSignedIn) {
    const shortName = session.user.email.split('@')[0];
    els.accountBtnLabel.textContent = shortName.length > 12 ? `${shortName.slice(0, 12)}…` : shortName;
  } else {
    els.accountBtnLabel.textContent = t(lang, 'accountSignIn');
  }
}

let toastTimer = null;

function getLang() {
  return progress.lang === 'ru' ? 'ru' : 'en';
}

function getTypeLabel(type) {
  const lang = getLang();
  if (type === 'output') return t(lang, 'typeOutput');
  if (type === 'bug') return t(lang, 'typeBug');
  return t(lang, 'typeFill');
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2200);
}

function escapeText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  els.themeToggle.textContent = theme === 'dark' ? '\u2600' : '\u263E';
  els.themeToggle.title = t(getLang(), 'themeToggleTitle');
}

function applyStaticLabels() {
  const lang = getLang();
  document.documentElement.setAttribute('lang', lang);
  els.langToggle.textContent = lang.toUpperCase();
  els.langToggle.title = t(lang, 'langToggleTitle');
  els.sidebarTitle.textContent = t(lang, 'lessons');
  els.lessonSearch.placeholder = t(lang, 'searchPlaceholder');
  els.weakSpotsLabel.textContent = t(lang, 'weakSpots');
  els.examBtnLabel.textContent = t(lang, 'exam');
  els.statsBtnLabel.textContent = t(lang, 'stats');
  els.shortcutHint.innerHTML = t(lang, 'shortcutHint');
  els.resetBtn.textContent = t(lang, 'resetProgress');
  els.statsModalTitle.textContent = t(lang, 'statsTitle');
  els.statsDoneBtn.textContent = t(lang, 'statsClose');
  els.exportBtn.textContent = t(lang, 'exportBtn');
  els.importBtnLabel.textContent = t(lang, 'importBtn');
  els.authModalTitle.textContent = t(lang, 'accountTitle');
  renderAccountButton();
}

function stopExamTimer() {
  if (ui.examTimerId !== null) {
    clearInterval(ui.examTimerId);
    ui.examTimerId = null;
  }
}

function renderStats() {
  const level = getLevel(progress.xp);
  const xpIntoLevel = progress.xp % 100;
  els.levelLabel.textContent = `LVL ${level}`;
  els.xpValue.textContent = `${progress.xp} XP`;
  els.xpFill.style.width = `${xpIntoLevel}%`;
  els.streakValue.textContent = `${progress.streak}d`;
  els.weakCount.textContent = String(progress.weakSpots.length);
  els.weakCount.classList.toggle('has-items', progress.weakSpots.length > 0);
  els.weakSpotsBtn.classList.toggle('is-active', ui.mode === 'review');
  els.examBtn.classList.toggle(
    'is-active',
    ui.mode === 'exam-intro' || ui.mode === 'exam-run' || ui.mode === 'exam-result',
  );
}

function renderSidebar() {
  const lang = getLang();
  const doneSet = new Set(progress.completedExercises);
  let completedLessons = 0;
  const q = ui.searchQuery.trim().toLowerCase();

  const items = LESSONS.map((rawLesson, idx) => {
    const lesson = localizeLesson(rawLesson, lang);
    const isDone = isLessonComplete(progress, rawLesson);
    if (isDone) completedLessons += 1;
    const lessonDoneCount = rawLesson.exercises.filter((ex) => doneSet.has(ex.id)).length;
    const matches =
      !q ||
      lesson.title.toLowerCase().includes(q) ||
      lesson.shortTitle.toLowerCase().includes(q) ||
      rawLesson.title.toLowerCase().includes(q);
    return { lesson, idx, isDone, lessonDoneCount, total: rawLesson.exercises.length, matches };
  }).filter((item) => item.matches);

  if (items.length === 0) {
    els.lessonList.innerHTML = `<div class="empty-search">${escapeText(t(lang, 'noLessonsMatch'))}</div>`;
  } else {
    els.lessonList.innerHTML = items
      .map(({ lesson, idx, isDone, lessonDoneCount, total }) => {
        const isLessonMode = ui.mode === 'lesson' || ui.mode === 'practice';
        const isActive = isLessonMode && ui.lessonIndex === idx;
        return `
          <button
            type="button"
            class="lesson-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"
            data-lesson-index="${idx}"
          >
            <span class="lesson-num">${isDone ? '\u2713' : idx + 1}</span>
            <span class="lesson-title">${escapeText(lesson.shortTitle)}</span>
            <span class="lesson-count">${lessonDoneCount}/${total}</span>
          </button>
        `;
      })
      .join('');
  }

  els.overallProgress.textContent = `${completedLessons} / ${LESSONS.length}`;
}

function renderCodeBlock(code, caption = 'Java') {
  const lang = getLang();
  return `
    <div class="code-block">
      <div class="code-header">
        <span>${escapeText(caption)}</span>
        <button type="button" class="copy-btn" data-copy-code>${escapeText(t(lang, 'copy'))}</button>
      </div>
      <pre><code>${highlightJava(code)}</code></pre>
    </div>
  `;
}

function renderLessonView() {
  const lang = getLang();
  const lesson = localizeLesson(LESSONS[ui.lessonIndex], lang);
  const hasPrev = ui.lessonIndex > 0;
  const pointsHtml = lesson.keyPoints.map((pt) => `<li>${escapeText(pt)}</li>`).join('');

  els.workspace.innerHTML = `
    <div class="view-tabs" role="tablist">
      <button type="button" class="tab-btn is-active" data-tab="lesson">${escapeText(t(lang, 'tabLesson'))}</button>
      <button type="button" class="tab-btn" data-tab="practice">${escapeText(t(lang, 'tabPractice'))} (${lesson.exercises.length})</button>
    </div>

    <article class="card">
      <div class="eyebrow">${escapeText(t(lang, 'lessonOf', ui.lessonIndex + 1, LESSONS.length))}</div>
      <h1>${escapeText(lesson.title)}</h1>
      <p class="lead">${escapeText(lesson.summary)}</p>
      <ul class="key-points">${pointsHtml}</ul>
      ${renderCodeBlock(lesson.example.code, lesson.example.caption)}

      <div class="actions-row">
        ${
          hasPrev
            ? `<button type="button" class="secondary-btn" data-prev-lesson>${escapeText(t(lang, 'previousLesson'))}</button>`
            : `<span></span>`
        }
        <button type="button" class="primary-btn" data-start-practice>
          ${escapeText(t(lang, 'startPractice'))}
        </button>
      </div>
    </article>
  `;
}

function renderExerciseCard({ lesson, exercise, dotsHtml, eyebrow, nextLabel, showTabs = true, headerRightHtml = '' }) {
  const lang = getLang();
  const optionsHtml = exercise.options
    .map((option, idx) => {
      let stateClass = '';
      if (ui.answered) {
        if (idx === exercise.answerIndex) {
          stateClass = 'is-correct';
        } else if (idx === ui.selectedOption) {
          stateClass = 'is-wrong';
        }
      }
      return `
        <button
          type="button"
          class="option-btn ${stateClass}"
          data-option-index="${idx}"
          ${ui.answered ? 'disabled' : ''}
        >
          <span class="option-key">${idx + 1}</span>
          <span class="option-text">${escapeText(option)}</span>
        </button>
      `;
    })
    .join('');

  const feedbackHtml = ui.answered
    ? `
      <div class="feedback ${ui.lastWasCorrect ? 'is-ok' : 'is-bad'}">
        <strong>${escapeText(ui.lastWasCorrect ? t(lang, 'correct') : t(lang, 'notQuite'))}</strong>
        <p>${escapeText(exercise.explanation)}</p>
        ${
          ui.mode === 'review' && ui.lastWasCorrect
            ? `<div class="feedback-note">${escapeText(t(lang, 'weakSpotCleared'))}</div>`
            : !ui.lastWasCorrect
              ? `<div class="feedback-note">${escapeText(t(lang, 'addedToWeakSpots'))}</div>`
              : ''
        }
      </div>
    `
    : '';

  const tabsHtml = showTabs
    ? `
      <div class="view-tabs" role="tablist">
        <button type="button" class="tab-btn" data-tab="lesson">${escapeText(t(lang, 'tabLesson'))}</button>
        <button type="button" class="tab-btn is-active" data-tab="practice">${escapeText(t(lang, 'tabPractice'))} (${lesson.exercises.length})</button>
      </div>
    `
    : '';

  els.workspace.innerHTML = `
    ${tabsHtml}
    <article class="card">
      <div class="exam-header-row">
        <div class="exercise-meta">
          <span class="eyebrow">${escapeText(eyebrow)}</span>
          <span class="type-chip">${escapeText(getTypeLabel(exercise.type))}</span>
        </div>
        ${headerRightHtml}
      </div>
      <div class="progress-dots">${dotsHtml}</div>
      <h1 class="prompt-title">${escapeText(exercise.prompt)}</h1>
      ${renderCodeBlock(exercise.code, 'Java')}
      <div class="options-grid">${optionsHtml}</div>
      ${feedbackHtml}
      <div class="actions-row">
        <button type="button" class="secondary-btn" data-back-btn>
          ${escapeText(ui.mode === 'exam-run' ? t(lang, 'examExit') : ui.mode === 'review' ? t(lang, 'backToLessons') : t(lang, 'backToLesson'))}
        </button>
        ${
          ui.answered
            ? `<button type="button" class="primary-btn" data-next-btn>${escapeText(nextLabel)}</button>`
            : `<span></span>`
        }
      </div>
    </article>
  `;
}

function renderPracticeView() {
  const lang = getLang();
  const rawLesson = LESSONS[ui.lessonIndex];
  const lesson = localizeLesson(rawLesson, lang);
  const exercise = localizeExercise(rawLesson.exercises[ui.exerciseIndex], lang);
  const doneSet = new Set(progress.completedExercises);

  const dotsHtml = rawLesson.exercises
    .map((ex, idx) => {
      const cls = [
        'dot',
        idx === ui.exerciseIndex ? 'is-current' : '',
        doneSet.has(ex.id) ? 'is-done' : '',
      ].join(' ');
      return `<span class="${cls}"></span>`;
    })
    .join('');

  const isLastEx = ui.exerciseIndex >= rawLesson.exercises.length - 1;
  const isLastLesson = ui.lessonIndex >= LESSONS.length - 1;
  const nextLabel = isLastEx
    ? isLastLesson
      ? t(lang, 'finishCourse')
      : t(lang, 'nextLesson')
    : t(lang, 'nextQuestion');

  renderExerciseCard({
    lesson,
    exercise,
    dotsHtml,
    eyebrow: `${lesson.shortTitle} · ${t(lang, 'questionOf', ui.exerciseIndex + 1, rawLesson.exercises.length)}`,
    nextLabel,
  });
}

function renderReviewView() {
  const lang = getLang();
  const ids = progress.weakSpots;
  if (ids.length === 0) {
    els.workspace.innerHTML = `
      <article class="card empty-state">
        <div class="eyebrow">${escapeText(t(lang, 'weakSpots'))}</div>
        <h1>${escapeText(t(lang, 'noWeakSpotsTitle'))}</h1>
        <p class="lead">${escapeText(t(lang, 'noWeakSpotsLead'))}</p>
        <div class="actions-row">
          <button type="button" class="secondary-btn" data-open-exam>${escapeText(t(lang, 'exam'))}</button>
          <button type="button" class="primary-btn" data-back-btn>${escapeText(t(lang, 'backToLessons'))}</button>
        </div>
      </article>
    `;
    return;
  }

  if (ui.reviewIndex >= ids.length) {
    ui.reviewIndex = 0;
  }
  const found = getExerciseById(ids[ui.reviewIndex]);
  if (!found) return;

  const lesson = localizeLesson(found.lesson, lang);
  const exercise = localizeExercise(found.exercise, lang);
  const dotsHtml = ids
    .map((_, idx) => `<span class="dot ${idx === ui.reviewIndex ? 'is-current' : ''}"></span>`)
    .join('');

  renderExerciseCard({
    lesson,
    exercise,
    dotsHtml,
    eyebrow: `${t(lang, 'weakSpots')} · ${lesson.shortTitle} (${ui.reviewIndex + 1}/${ids.length})`,
    nextLabel: ids.length > 1 ? t(lang, 'nextWeakSpot') : t(lang, 'finishReview'),
    showTabs: false,
  });
}

function renderExamIntro() {
  const lang = getLang();
  els.workspace.innerHTML = `
    <article class="card">
      <div class="eyebrow">Java Quest</div>
      <h1>${escapeText(t(lang, 'examTitle'))}</h1>
      <p class="lead">${escapeText(t(lang, 'examLead'))}</p>
      <div class="exam-summary-grid">
        <div class="metric-card">
          <div class="metric-value">${EXAM_DEFAULT_COUNT}</div>
          <div class="metric-label">${escapeText(t(lang, 'statExercises'))}</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${formatTimer(EXAM_DEFAULT_SECONDS)}</div>
          <div class="metric-label">Timer</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${progress.bestExamPct}%</div>
          <div class="metric-label">Best</div>
        </div>
      </div>
      <div class="actions-row">
        <button type="button" class="secondary-btn" data-back-btn>${escapeText(t(lang, 'backToLessons'))}</button>
        <button type="button" class="primary-btn" data-start-exam>${escapeText(t(lang, 'examStart'))}</button>
      </div>
    </article>
  `;
}

function renderExamRun() {
  const lang = getLang();
  const item = ui.examQuestions[ui.examIndex];
  if (!item) return finishExam();

  const lesson = localizeLesson(item.lesson, lang);
  const exercise = localizeExercise(item.exercise, lang);
  const dotsHtml = ui.examQuestions
    .map((_, idx) => {
      const answered = ui.examAnswers[idx] !== undefined;
      const cls = ['dot', idx === ui.examIndex ? 'is-current' : '', answered ? 'is-done' : ''].join(' ');
      return `<span class="${cls}"></span>`;
    })
    .join('');

  const urgentClass = ui.examTimeLeft <= 30 ? 'is-urgent' : '';
  const timerHtml = `<span class="timer-pill ${urgentClass}" id="examTimer">\u23F1 ${formatTimer(ui.examTimeLeft)}</span>`;

  renderExerciseCard({
    lesson,
    exercise,
    dotsHtml,
    eyebrow: `${t(lang, 'exam')} · ${t(lang, 'questionOf', ui.examIndex + 1, ui.examQuestions.length)}`,
    nextLabel: ui.examIndex >= ui.examQuestions.length - 1 ? t(lang, 'examResultTitle') : t(lang, 'nextQuestion'),
    showTabs: false,
    headerRightHtml: timerHtml,
  });
}

function renderExamResult() {
  const lang = getLang();
  const summary = ui.examSummary;
  if (!summary) return renderExamIntro();

  const breakdownHtml = summary.breakdown
    .map((entry) => {
      const locLesson = localizeLesson(entry.lesson, lang);
      const pct = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
      return `
        <div class="breakdown-row">
          <span>${escapeText(locLesson.shortTitle)}</span>
          <div class="breakdown-bar">
            <div class="breakdown-fill ${pct < 50 ? 'is-low' : ''}" style="width: ${pct}%"></div>
          </div>
          <span>${entry.correct}/${entry.total}</span>
        </div>
      `;
    })
    .join('');

  els.workspace.innerHTML = `
    <article class="card">
      <div class="eyebrow">${escapeText(t(lang, 'exam'))}</div>
      <h1>${escapeText(t(lang, 'examResultTitle'))}</h1>
      <p class="lead">${escapeText(summary.missedIds.length === 0 ? t(lang, 'examPerfect') : t(lang, 'examWeakAdded', summary.missedIds.length))}</p>

      <div class="exam-summary-grid">
        <div class="metric-card">
          <div class="metric-value">${summary.correct}/${summary.total}</div>
          <div class="metric-label">${escapeText(t(lang, 'examScore', summary.correct, summary.total))}</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${summary.accuracy}%</div>
          <div class="metric-label">${escapeText(t(lang, 'examAccuracy', summary.accuracy))}</div>
        </div>
        <div class="metric-card">
          <div class="metric-value">${progress.examsPassed}</div>
          <div class="metric-label">${escapeText(t(lang, 'statExams'))}</div>
        </div>
      </div>

      <h3>${escapeText(t(lang, 'examBreakdown'))}</h3>
      <div class="breakdown-list">${breakdownHtml}</div>

      <div class="actions-row">
        <button type="button" class="secondary-btn" data-back-btn>${escapeText(t(lang, 'backToLessons'))}</button>
        <button type="button" class="primary-btn" data-start-exam>${escapeText(t(lang, 'examRetry'))}</button>
      </div>
    </article>
  `;
}

function render() {
  applyStaticLabels();
  applyTheme(progress.theme);
  renderStats();
  renderSidebar();

  if (ui.mode === 'lesson') renderLessonView();
  else if (ui.mode === 'practice') renderPracticeView();
  else if (ui.mode === 'review') renderReviewView();
  else if (ui.mode === 'exam-intro') renderExamIntro();
  else if (ui.mode === 'exam-run') renderExamRun();
  else if (ui.mode === 'exam-result') renderExamResult();
}

function openStatsModal() {
  const lang = getLang();
  const completedLessons = LESSONS.filter((l) => isLessonComplete(progress, l)).length;
  const totalExercises = LESSONS.reduce((sum, l) => sum + l.exercises.length, 0);
  const achievements = computeAchievements(progress, LESSONS);

  const achHtml = achievements
    .map((ach) => {
      const info = ach[lang] || ach.en;
      return `
        <div class="achievement-card ${ach.unlocked ? 'is-unlocked' : ''}">
          <span class="achievement-icon" aria-hidden="true">${ach.icon}</span>
          <div>
            <div class="achievement-name">${escapeText(info.title)}</div>
            <div class="achievement-desc">${escapeText(info.desc)}</div>
          </div>
        </div>
      `;
    })
    .join('');

  els.statsModalBody.innerHTML = `
    <div class="stats-grid">
      <div class="metric-card">
        <div class="metric-value">${progress.xp}</div>
        <div class="metric-label">${escapeText(t(lang, 'statXp'))}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${getLevel(progress.xp)}</div>
        <div class="metric-label">${escapeText(t(lang, 'statLevel'))}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${progress.streak}d</div>
        <div class="metric-label">${escapeText(t(lang, 'statStreak'))}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${progress.completedExercises.length}/${totalExercises}</div>
        <div class="metric-label">${escapeText(t(lang, 'statExercises'))}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${completedLessons}/${LESSONS.length}</div>
        <div class="metric-label">${escapeText(t(lang, 'statLessons'))}</div>
      </div>
      <div class="metric-card">
        <div class="metric-value">${progress.examsPassed}</div>
        <div class="metric-label">${escapeText(t(lang, 'statExams'))}</div>
      </div>
    </div>
    <h3 class="achievements-title">${escapeText(t(lang, 'achievementsTitle'))}</h3>
    <div class="achievement-grid">${achHtml}</div>
  `;

  els.statsModal.hidden = false;
  els.statsModal.setAttribute('aria-hidden', 'false');
}

function closeStatsModal() {
  els.statsModal.hidden = true;
  els.statsModal.setAttribute('aria-hidden', 'true');
}

function openAuthModal() {
  ui.authError = '';
  ui.authNotice = '';
  renderAuthModalBody();
  els.authModal.hidden = false;
  els.authModal.setAttribute('aria-hidden', 'false');
}

function closeAuthModal() {
  els.authModal.hidden = true;
  els.authModal.setAttribute('aria-hidden', 'true');
}

function renderAuthModalBody() {
  const lang = getLang();
  const configured = isCloudConfigured(cloudConfig);

  if (session?.user?.id) {
    const syncClass = ui.syncState === 'ok' ? 'is-ok' : ui.syncState === 'error' ? 'is-error' : '';
    const syncText =
      ui.syncState === 'syncing'
        ? t(lang, 'accountSyncing')
        : ui.syncState === 'ok'
          ? t(lang, 'accountSynced')
          : ui.syncState === 'error'
            ? t(lang, 'accountSyncError')
            : '';

    els.authModalBody.innerHTML = `
      <div class="account-summary">
        <div class="muted">${escapeText(t(lang, 'accountSignedInAs'))}</div>
        <div class="account-email">${escapeText(session.user.email)}</div>
        ${syncText ? `<div class="sync-status ${syncClass}">${escapeText(syncText)}</div>` : ''}
        <div class="auth-actions">
          <button type="button" class="primary-btn" id="syncNowBtn">${escapeText(t(lang, 'accountSyncNow'))}</button>
          <button type="button" class="ghost-danger-btn" id="signOutBtn">${escapeText(t(lang, 'accountSignOut'))}</button>
        </div>
      </div>
    `;
    return;
  }

  const noticeHtml = !configured
    ? `<div class="auth-notice">${escapeText(t(lang, 'accountNotConfigured'))}</div>`
    : ui.authError
      ? `<div class="auth-notice is-error">${escapeText(ui.authError)}</div>`
      : ui.authNotice
        ? `<div class="auth-notice is-ok">${escapeText(ui.authNotice)}</div>`
        : '';

  els.authModalBody.innerHTML = `
    <div class="auth-tabs" role="tablist">
      <button type="button" class="auth-tab ${ui.authTab === 'login' ? 'is-active' : ''}" data-auth-tab="login">
        ${escapeText(t(lang, 'accountTabLogin'))}
      </button>
      <button type="button" class="auth-tab ${ui.authTab === 'register' ? 'is-active' : ''}" data-auth-tab="register">
        ${escapeText(t(lang, 'accountTabRegister'))}
      </button>
    </div>
    ${noticeHtml}
    <form class="auth-form" id="authForm">
      <div class="form-field">
        <label for="authEmail">${escapeText(t(lang, 'accountEmail'))}</label>
        <input id="authEmail" class="form-input" type="email" autocomplete="email" required placeholder="you@example.com" />
      </div>
      <div class="form-field">
        <label for="authPassword">${escapeText(t(lang, 'accountPassword'))}</label>
        <input id="authPassword" class="form-input" type="password" autocomplete="${ui.authTab === 'login' ? 'current-password' : 'new-password'}" minlength="6" required placeholder="${escapeText(t(lang, 'accountPasswordHint'))}" />
      </div>
      <div class="auth-actions">
        <button type="submit" class="primary-btn" ${ui.authBusy || !configured ? 'disabled' : ''}>
          ${escapeText(ui.authBusy ? t(lang, 'accountWorking') : ui.authTab === 'login' ? t(lang, 'accountLoginSubmit') : t(lang, 'accountRegisterSubmit'))}
        </button>
        <button type="button" class="secondary-btn" id="guestContinueBtn">
          ${escapeText(t(lang, 'accountGuest'))}
        </button>
      </div>
    </form>
  `;
}

function resetAnswerState() {
  ui.selectedOption = null;
  ui.answered = false;
  ui.lastWasCorrect = false;
}

function startExam() {
  stopExamTimer();
  ui.examQuestions = pickExamQuestions(getAllExercises(), EXAM_DEFAULT_COUNT);
  ui.examIndex = 0;
  ui.examAnswers = [];
  ui.examTimeLeft = EXAM_DEFAULT_SECONDS;
  ui.examSummary = null;
  ui.mode = 'exam-run';
  resetAnswerState();
  render();

  ui.examTimerId = setInterval(() => {
    ui.examTimeLeft -= 1;
    const timerEl = document.getElementById('examTimer');
    if (timerEl) {
      timerEl.textContent = `\u23F1 ${formatTimer(ui.examTimeLeft)}`;
      timerEl.classList.toggle('is-urgent', ui.examTimeLeft <= 30);
    }
    if (ui.examTimeLeft <= 0) {
      showToast(t(getLang(), 'examTimeUp'));
      finishExam();
    }
  }, 1000);
}

function finishExam() {
  stopExamTimer();
  const summary = summarizeExamResults(ui.examQuestions, ui.examAnswers);
  ui.examSummary = summary;
  progress = recordExamResult(progress, { score: summary.correct, total: summary.total });
  persistProgress();
  ui.mode = 'exam-result';
  resetAnswerState();
  render();
}

function getCurrentExercise() {
  if (ui.mode === 'practice') {
    return LESSONS[ui.lessonIndex]?.exercises[ui.exerciseIndex] ?? null;
  }
  if (ui.mode === 'review') {
    const id = progress.weakSpots[ui.reviewIndex];
    return id ? getExerciseById(id)?.exercise ?? null : null;
  }
  if (ui.mode === 'exam-run') {
    return ui.examQuestions[ui.examIndex]?.exercise ?? null;
  }
  return null;
}

function selectAnswer(optionIndex) {
  if (ui.answered) return;
  const exercise = getCurrentExercise();
  if (!exercise || optionIndex < 0 || optionIndex >= exercise.options.length) return;

  const isCorrect = optionIndex === exercise.answerIndex;
  const prevXp = progress.xp;
  progress = recordAttempt(progress, {
    exerciseId: exercise.id,
    isCorrect,
    xp: exercise.xp,
  });
  persistProgress();

  if (ui.mode === 'exam-run') {
    ui.examAnswers[ui.examIndex] = optionIndex;
  }

  ui.selectedOption = optionIndex;
  ui.answered = true;
  ui.lastWasCorrect = isCorrect;

  if (isCorrect && progress.xp > prevXp) {
    showToast(t(getLang(), 'xpGained', progress.xp - prevXp));
  }
  render();
}

function goNext() {
  if (ui.mode === 'practice') {
    const lesson = LESSONS[ui.lessonIndex];
    if (ui.exerciseIndex < lesson.exercises.length - 1) {
      ui.exerciseIndex += 1;
    } else if (ui.lessonIndex < LESSONS.length - 1) {
      ui.lessonIndex += 1;
      ui.exerciseIndex = 0;
      ui.mode = 'lesson';
    } else {
      ui.mode = 'exam-intro';
    }
    resetAnswerState();
    render();
  } else if (ui.mode === 'review') {
    if (progress.weakSpots.length === 0) {
      ui.mode = 'lesson';
    } else if (!ui.lastWasCorrect) {
      ui.reviewIndex = (ui.reviewIndex + 1) % progress.weakSpots.length;
    } else if (ui.reviewIndex >= progress.weakSpots.length) {
      ui.reviewIndex = 0;
    }
    resetAnswerState();
    render();
  } else if (ui.mode === 'exam-run') {
    if (ui.examIndex < ui.examQuestions.length - 1) {
      ui.examIndex += 1;
      resetAnswerState();
      render();
    } else {
      finishExam();
    }
  }
}

// Event delegation
els.lessonList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-lesson-index]');
  if (!btn) return;
  stopExamTimer();
  ui.lessonIndex = Number(btn.dataset.lessonIndex);
  ui.exerciseIndex = 0;
  ui.mode = 'lesson';
  resetAnswerState();
  els.sidebar.classList.remove('is-open');
  els.menuToggle.setAttribute('aria-expanded', 'false');
  render();
});

els.lessonSearch.addEventListener('input', (event) => {
  ui.searchQuery = event.target.value;
  renderSidebar();
});

els.workspace.addEventListener('click', async (event) => {
  const target = event.target;

  const copyBtn = target.closest('[data-copy-code]');
  if (copyBtn) {
    const code = copyBtn.closest('.code-block')?.querySelector('code')?.textContent ?? '';
    try {
      await navigator.clipboard.writeText(code);
      showToast(t(getLang(), 'copied'));
    } catch {
      showToast(t(getLang(), 'copyFailed'));
    }
    return;
  }

  const tabBtn = target.closest('[data-tab]');
  if (tabBtn) {
    ui.mode = tabBtn.dataset.tab;
    ui.exerciseIndex = 0;
    resetAnswerState();
    render();
    return;
  }

  if (target.closest('[data-prev-lesson]')) {
    if (ui.lessonIndex > 0) {
      ui.lessonIndex -= 1;
      ui.mode = 'lesson';
      resetAnswerState();
      render();
    }
    return;
  }

  if (target.closest('[data-start-practice]')) {
    ui.mode = 'practice';
    ui.exerciseIndex = 0;
    resetAnswerState();
    render();
    return;
  }

  if (target.closest('[data-start-exam]') || target.closest('[data-open-exam]')) {
    startExam();
    return;
  }

  const optionBtn = target.closest('[data-option-index]');
  if (optionBtn) {
    selectAnswer(Number(optionBtn.dataset.optionIndex));
    return;
  }

  if (target.closest('[data-next-btn]')) {
    goNext();
    return;
  }

  if (target.closest('[data-back-btn]')) {
    stopExamTimer();
    ui.mode = 'lesson';
    resetAnswerState();
    render();
  }
});

els.weakSpotsBtn.addEventListener('click', () => {
  stopExamTimer();
  ui.mode = 'review';
  ui.reviewIndex = 0;
  resetAnswerState();
  render();
});

els.examBtn.addEventListener('click', () => {
  stopExamTimer();
  ui.mode = 'exam-intro';
  resetAnswerState();
  render();
});

els.statsBtn.addEventListener('click', openStatsModal);
els.closeStatsBtn.addEventListener('click', closeStatsModal);
els.statsDoneBtn.addEventListener('click', closeStatsModal);
els.statsModal.addEventListener('click', (event) => {
  if (event.target === els.statsModal) closeStatsModal();
});

els.exportBtn.addEventListener('click', () => {
  const blob = new Blob([exportState(progress)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'java-quest-progress.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast(t(getLang(), 'exportedToast'));
});

els.importInput.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const imported = parseImportedState(text);
    if (!imported) {
      showToast(t(getLang(), 'importFailedToast'));
      return;
    }
    progress = imported;
    persistProgress();
    render();
    openStatsModal();
    showToast(t(getLang(), 'importedToast'));
  } catch {
    showToast(t(getLang(), 'importFailedToast'));
  } finally {
    els.importInput.value = '';
  }
});

els.langToggle.addEventListener('click', () => {
  progress = { ...progress, lang: getLang() === 'en' ? 'ru' : 'en' };
  persistProgress();
  render();
});

els.themeToggle.addEventListener('click', () => {
  progress = { ...progress, theme: progress.theme === 'dark' ? 'light' : 'dark' };
  persistProgress();
  applyTheme(progress.theme);
});

els.resetBtn.addEventListener('click', () => {
  if (!window.confirm(t(getLang(), 'resetConfirm'))) return;
  stopExamTimer();
  const prevLang = getLang();
  const prevTheme = progress.theme;
  progress = { ...resetState(storage), lang: prevLang, theme: prevTheme };
  persistProgress();
  ui.mode = 'lesson';
  ui.lessonIndex = 0;
  ui.exerciseIndex = 0;
  ui.reviewIndex = 0;
  resetAnswerState();
  showToast(t(getLang(), 'resetToast'));
  render();
});

els.accountBtn.addEventListener('click', openAuthModal);
els.closeAuthBtn.addEventListener('click', closeAuthModal);
els.authModal.addEventListener('click', (event) => {
  if (event.target === els.authModal) closeAuthModal();
});

els.authModalBody.addEventListener('click', async (event) => {
  const tabBtn = event.target.closest('[data-auth-tab]');
  if (tabBtn) {
    ui.authTab = tabBtn.dataset.authTab;
    ui.authError = '';
    ui.authNotice = '';
    renderAuthModalBody();
    return;
  }

  if (event.target.closest('#guestContinueBtn')) {
    closeAuthModal();
    return;
  }

  if (event.target.closest('#syncNowBtn')) {
    await syncFromCloudAndMerge();
    return;
  }

  if (event.target.closest('#signOutBtn')) {
    const token = session?.accessToken;
    clearTimeout(syncTimerId);
    session = null;
    clearSession(storage);
    ui.syncState = 'idle';
    await signOut(cloudConfig, token);
    renderAccountButton();
    renderAuthModalBody();
    showToast(t(getLang(), 'accountSignedOut'));
  }
});

els.authModalBody.addEventListener('submit', async (event) => {
  if (event.target.id !== 'authForm') return;
  event.preventDefault();
  if (ui.authBusy || !isCloudConfigured(cloudConfig)) return;

  const email = els.authModalBody.querySelector('#authEmail')?.value?.trim() || '';
  const password = els.authModalBody.querySelector('#authPassword')?.value || '';
  ui.authBusy = true;
  ui.authError = '';
  ui.authNotice = '';
  renderAuthModalBody();

  try {
    if (ui.authTab === 'register') {
      const result = await signUp(cloudConfig, email, password);
      if (result.session) {
        session = result.session;
        saveSession(session, storage);
        await syncFromCloudAndMerge();
        showToast(t(getLang(), 'accountWelcome'));
        closeAuthModal();
      } else {
        ui.authNotice = t(getLang(), 'accountCheckEmail');
        ui.authTab = 'login';
      }
    } else {
      session = await signIn(cloudConfig, email, password);
      saveSession(session, storage);
      await syncFromCloudAndMerge();
      showToast(t(getLang(), 'accountWelcome'));
      closeAuthModal();
    }
  } catch (err) {
    ui.authError = err?.message || 'Authentication failed.';
  } finally {
    ui.authBusy = false;
    renderAccountButton();
    if (!els.authModal.hidden) renderAuthModalBody();
  }
});

els.menuToggle.addEventListener('click', () => {
  const open = els.sidebar.classList.toggle('is-open');
  els.menuToggle.setAttribute('aria-expanded', String(open));
});

els.brandHome.addEventListener('click', (event) => {
  event.preventDefault();
  stopExamTimer();
  ui.mode = 'lesson';
  ui.lessonIndex = 0;
  resetAnswerState();
  render();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !els.authModal.hidden) {
    closeAuthModal();
    return;
  }
  if (event.key === 'Escape' && !els.statsModal.hidden) {
    closeStatsModal();
    return;
  }
  if (!els.statsModal.hidden || !els.authModal.hidden) return;
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return;

  if (ui.mode === 'practice' || ui.mode === 'review' || ui.mode === 'exam-run') {
    if (!ui.answered && event.key >= '1' && event.key <= '4') {
      selectAnswer(Number(event.key) - 1);
    } else if (ui.answered && event.key === 'Enter') {
      goNext();
    }
  }
});

render();
if (session && isCloudConfigured(cloudConfig)) {
  syncFromCloudAndMerge();
}
