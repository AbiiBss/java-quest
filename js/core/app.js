import { LESSONS, getExerciseById } from '../data/lessons.js';
import { highlightJava } from './highlighter.js';
import {
  loadState,
  saveState,
  recordAttempt,
  getLevel,
  isLessonComplete,
  resetState,
} from './progress.js';

const TYPE_LABELS = {
  output: 'Predict Output',
  bug: 'Spot the Bug',
  fill: 'Fill the Blank',
};

const storage = typeof window !== 'undefined' ? window.localStorage : null;

let progress = loadState(storage);
let ui = {
  mode: 'lesson', // 'lesson' | 'practice' | 'review'
  lessonIndex: 0,
  exerciseIndex: 0,
  reviewIndex: 0,
  selectedOption: null,
  answered: false,
  lastWasCorrect: false,
};

const els = {
  workspace: document.getElementById('workspace'),
  lessonList: document.getElementById('lessonList'),
  overallProgress: document.getElementById('overallProgress'),
  levelLabel: document.getElementById('levelLabel'),
  xpValue: document.getElementById('xpValue'),
  xpFill: document.getElementById('xpFill'),
  streakValue: document.getElementById('streakValue'),
  weakCount: document.getElementById('weakCount'),
  weakSpotsBtn: document.getElementById('weakSpotsBtn'),
  themeToggle: document.getElementById('themeToggle'),
  resetBtn: document.getElementById('resetBtn'),
  menuToggle: document.getElementById('menuToggle'),
  sidebar: document.getElementById('sidebar'),
  brandHome: document.getElementById('brandHome'),
  toast: document.getElementById('toast'),
};

let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2000);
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
}

function renderSidebar() {
  const doneSet = new Set(progress.completedExercises);
  let completedLessons = 0;

  els.lessonList.innerHTML = LESSONS.map((lesson, idx) => {
    const lessonDoneCount = lesson.exercises.filter((ex) => doneSet.has(ex.id)).length;
    const isDone = isLessonComplete(progress, lesson);
    if (isDone) completedLessons += 1;
    const isActive = ui.mode !== 'review' && ui.lessonIndex === idx;

    return `
      <button
        type="button"
        class="lesson-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"
        data-lesson-index="${idx}"
      >
        <span class="lesson-num">${isDone ? '\u2713' : idx + 1}</span>
        <span class="lesson-title">${escapeText(lesson.shortTitle)}</span>
        <span class="lesson-count">${lessonDoneCount}/${lesson.exercises.length}</span>
      </button>
    `;
  }).join('');

  els.overallProgress.textContent = `${completedLessons} / ${LESSONS.length}`;
}

function renderCodeBlock(code, caption = 'Java') {
  return `
    <div class="code-block">
      <div class="code-header">
        <span>${escapeText(caption)}</span>
        <button type="button" class="copy-btn" data-copy-code>Copy</button>
      </div>
      <pre><code>${highlightJava(code)}</code></pre>
    </div>
  `;
}

function renderLessonView() {
  const lesson = LESSONS[ui.lessonIndex];
  const hasPrev = ui.lessonIndex > 0;
  const pointsHtml = lesson.keyPoints.map((pt) => `<li>${escapeText(pt)}</li>`).join('');

  els.workspace.innerHTML = `
    <div class="view-tabs" role="tablist">
      <button type="button" class="tab-btn is-active" data-tab="lesson">Lesson</button>
      <button type="button" class="tab-btn" data-tab="practice">Practice (${lesson.exercises.length})</button>
    </div>

    <article class="card">
      <div class="eyebrow">Lesson ${ui.lessonIndex + 1} of ${LESSONS.length}</div>
      <h1>${escapeText(lesson.title)}</h1>
      <p class="lead">${escapeText(lesson.summary)}</p>
      <ul class="key-points">${pointsHtml}</ul>
      ${renderCodeBlock(lesson.example.code, lesson.example.caption)}

      <div class="actions-row">
        ${
          hasPrev
            ? `<button type="button" class="secondary-btn" data-prev-lesson>Previous lesson</button>`
            : `<span></span>`
        }
        <button type="button" class="primary-btn" data-start-practice>
          Start practice &rarr;
        </button>
      </div>
    </article>
  `;
}

function renderExerciseCard({ lesson, exercise, dotsHtml, eyebrow, nextLabel, showTabs = true }) {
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
      <div class="feedback ${ui.lastWasCorrect ? 'is-correct' : 'is-wrong'}" role="status">
        <strong>${ui.lastWasCorrect ? 'Correct!' : 'Not quite.'}</strong>
        <span>${escapeText(exercise.explanation)}</span>
      </div>
    `
    : '';

  const tabsHtml = showTabs
    ? `
      <div class="view-tabs" role="tablist">
        <button type="button" class="tab-btn" data-tab="lesson">Lesson</button>
        <button type="button" class="tab-btn is-active" data-tab="practice">Practice (${lesson.exercises.length})</button>
      </div>
    `
    : '';

  els.workspace.innerHTML = `
    ${tabsHtml}
    <article class="card">
      ${dotsHtml}
      <div class="eyebrow">${escapeText(eyebrow)} &middot; ${escapeText(TYPE_LABELS[exercise.type] || 'Challenge')} &middot; +${exercise.xp} XP</div>
      <h1>${escapeText(exercise.prompt)}</h1>
      ${renderCodeBlock(exercise.code, `${lesson.shortTitle}.java`)}
      <div class="options-grid">${optionsHtml}</div>
      ${feedbackHtml}
      <div class="actions-row">
        <button type="button" class="secondary-btn" data-back-to-lesson>
          ${showTabs ? 'Back to lesson' : 'Back to lessons'}
        </button>
        ${
          ui.answered
            ? `<button type="button" class="primary-btn" data-next-step>${escapeText(nextLabel)}</button>`
            : `<span class="muted">Pick an option (keys 1-4)</span>`
        }
      </div>
    </article>
  `;
}

function renderPracticeView() {
  const lesson = LESSONS[ui.lessonIndex];
  const exercise = lesson.exercises[ui.exerciseIndex];
  const doneSet = new Set(progress.completedExercises);

  const dotsHtml = `
    <div class="progress-dots" aria-label="Exercise progress">
      ${lesson.exercises
        .map((ex, idx) => {
          const classes = ['dot'];
          if (idx === ui.exerciseIndex) classes.push('is-current');
          if (doneSet.has(ex.id)) classes.push('is-done');
          return `<span class="${classes.join(' ')}"></span>`;
        })
        .join('')}
    </div>
  `;

  const isLastEx = ui.exerciseIndex >= lesson.exercises.length - 1;
  const isLastLesson = ui.lessonIndex >= LESSONS.length - 1;
  const nextLabel = isLastEx
    ? isLastLesson
      ? 'Finish course \u2713'
      : 'Next lesson \u2192'
    : 'Next exercise \u2192';

  renderExerciseCard({
    lesson,
    exercise,
    dotsHtml,
    eyebrow: `Exercise ${ui.exerciseIndex + 1} of ${lesson.exercises.length}`,
    nextLabel,
    showTabs: true,
  });
}

function renderReviewView() {
  const queue = progress.weakSpots
    .map((id) => getExerciseById(id))
    .filter(Boolean);

  if (queue.length === 0) {
    els.workspace.innerHTML = `
      <article class="card empty-state">
        <div class="emoji" aria-hidden="true">&#127881;</div>
        <h1>No weak spots right now!</h1>
        <p class="lead">Every exercise you missed has been cleared. Keep exploring the next Java lesson.</p>
        <button type="button" class="primary-btn" data-back-to-lesson>Go to lessons</button>
      </article>
    `;
    return;
  }

  if (ui.reviewIndex >= queue.length) {
    ui.reviewIndex = 0;
  }

  const current = queue[ui.reviewIndex];
  const dotsHtml = `
    <div class="progress-dots" aria-label="Weak spot queue">
      ${queue
        .map((_, idx) => `<span class="dot ${idx === ui.reviewIndex ? 'is-current' : ''}"></span>`)
        .join('')}
    </div>
  `;

  renderExerciseCard({
    lesson: current.lesson,
    exercise: current.exercise,
    dotsHtml,
    eyebrow: `Weak Spot Review (${queue.length} left)`,
    nextLabel: queue.length === 1 ? 'Done reviewing \u2713' : 'Next weak spot \u2192',
    showTabs: false,
  });
}

function render() {
  applyTheme(progress.theme);
  renderStats();
  renderSidebar();

  if (ui.mode === 'review') {
    renderReviewView();
  } else if (ui.mode === 'practice') {
    renderPracticeView();
  } else {
    renderLessonView();
  }
}

function resetQuestionState() {
  ui.selectedOption = null;
  ui.answered = false;
  ui.lastWasCorrect = false;
}

function getActiveExerciseContext() {
  if (ui.mode === 'review') {
    const queue = progress.weakSpots.map((id) => getExerciseById(id)).filter(Boolean);
    return queue[ui.reviewIndex] || null;
  }
  if (ui.mode === 'practice') {
    const lesson = LESSONS[ui.lessonIndex];
    const exercise = lesson.exercises[ui.exerciseIndex];
    return { lesson, exercise };
  }
  return null;
}

function handleAnswer(optionIndex) {
  if (ui.answered) return;
  const ctx = getActiveExerciseContext();
  if (!ctx) return;

  const isCorrect = optionIndex === ctx.exercise.answerIndex;
  const prevXp = progress.xp;

  progress = recordAttempt(progress, {
    exerciseId: ctx.exercise.id,
    isCorrect,
    xp: ctx.exercise.xp,
  });
  saveState(progress, storage);

  ui.selectedOption = optionIndex;
  ui.answered = true;
  ui.lastWasCorrect = isCorrect;

  if (isCorrect && progress.xp > prevXp) {
    showToast(`+${progress.xp - prevXp} XP earned!`);
  }

  render();
}

function handleNextStep() {
  if (ui.mode === 'review') {
    resetQuestionState();
    const remaining = progress.weakSpots.filter((id) => Boolean(getExerciseById(id)));
    if (remaining.length === 0) {
      ui.mode = 'lesson';
      showToast('All weak spots cleared!');
    } else if (ui.reviewIndex >= remaining.length) {
      ui.reviewIndex = 0;
    }
    render();
    return;
  }

  if (ui.mode === 'practice') {
    const lesson = LESSONS[ui.lessonIndex];
    resetQuestionState();
    if (ui.exerciseIndex < lesson.exercises.length - 1) {
      ui.exerciseIndex += 1;
    } else if (ui.lessonIndex < LESSONS.length - 1) {
      ui.lessonIndex += 1;
      ui.exerciseIndex = 0;
      ui.mode = 'lesson';
      showToast(`Unlocked ${LESSONS[ui.lessonIndex].shortTitle}`);
    } else {
      ui.mode = 'lesson';
      showToast('Course complete! Great work!');
    }
    render();
  }
}

function closeMobileMenu() {
  els.sidebar.classList.remove('is-open');
  els.menuToggle.setAttribute('aria-expanded', 'false');
}

// Event delegation
els.lessonList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-lesson-index]');
  if (!btn) return;
  ui.lessonIndex = Number(btn.dataset.lessonIndex);
  ui.exerciseIndex = 0;
  ui.mode = 'lesson';
  resetQuestionState();
  closeMobileMenu();
  render();
});

els.workspace.addEventListener('click', async (e) => {
  if (e.target.closest('[data-copy-code]')) {
    const codeEl = e.target.closest('.code-block')?.querySelector('code');
    if (codeEl && navigator.clipboard) {
      await navigator.clipboard.writeText(codeEl.textContent || '');
      showToast('Code copied');
    }
    return;
  }

  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) {
    ui.mode = tabBtn.dataset.tab;
    ui.exerciseIndex = 0;
    resetQuestionState();
    render();
    return;
  }

  if (e.target.closest('[data-start-practice]')) {
    ui.mode = 'practice';
    ui.exerciseIndex = 0;
    resetQuestionState();
    render();
    return;
  }

  if (e.target.closest('[data-prev-lesson]')) {
    ui.lessonIndex = Math.max(0, ui.lessonIndex - 1);
    ui.mode = 'lesson';
    resetQuestionState();
    render();
    return;
  }

  if (e.target.closest('[data-back-to-lesson]')) {
    ui.mode = 'lesson';
    resetQuestionState();
    render();
    return;
  }

  const optionBtn = e.target.closest('[data-option-index]');
  if (optionBtn) {
    handleAnswer(Number(optionBtn.dataset.optionIndex));
    return;
  }

  if (e.target.closest('[data-next-step]')) {
    handleNextStep();
  }
});

els.weakSpotsBtn.addEventListener('click', () => {
  ui.mode = ui.mode === 'review' ? 'lesson' : 'review';
  ui.reviewIndex = 0;
  resetQuestionState();
  closeMobileMenu();
  render();
});

els.themeToggle.addEventListener('click', () => {
  progress = { ...progress, theme: progress.theme === 'dark' ? 'light' : 'dark' };
  saveState(progress, storage);
  render();
});

els.resetBtn.addEventListener('click', () => {
  if (!window.confirm('Reset all XP, streak, completed lessons, and weak spots?')) return;
  const currentTheme = progress.theme;
  progress = { ...resetState(storage), theme: currentTheme };
  saveState(progress, storage);
  ui.lessonIndex = 0;
  ui.exerciseIndex = 0;
  ui.mode = 'lesson';
  resetQuestionState();
  showToast('Progress reset');
  render();
});

els.menuToggle.addEventListener('click', () => {
  const open = els.sidebar.classList.toggle('is-open');
  els.menuToggle.setAttribute('aria-expanded', String(open));
});

els.brandHome.addEventListener('click', (e) => {
  e.preventDefault();
  ui.mode = 'lesson';
  resetQuestionState();
  render();
});

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (ui.mode !== 'practice' && ui.mode !== 'review') return;

  if (!ui.answered && ['1', '2', '3', '4'].includes(e.key)) {
    handleAnswer(Number(e.key) - 1);
  } else if (ui.answered && e.key === 'Enter') {
    e.preventDefault();
    handleNextStep();
  }
});

render();
