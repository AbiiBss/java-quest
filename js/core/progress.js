export const STORAGE_KEY = 'java-quest:progress:v1';

export function createDefaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    completedExercises: [],
    weakSpots: [],
    theme: 'dark',
    lang: 'en',
    examsPassed: 0,
    bestExamPct: 0,
  };
}

export function getTodayIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function diffDays(fromIso, toIso) {
  if (!fromIso || !toIso) return null;
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return null;
  return Math.round((to - from) / 86_400_000);
}

export function getLevel(xp) {
  return 1 + Math.floor(Math.max(0, xp) / 100);
}

export function normalizeState(parsed) {
  if (!parsed || typeof parsed !== 'object') return createDefaultState();
  return {
    xp: Number.isFinite(parsed.xp) && parsed.xp >= 0 ? parsed.xp : 0,
    streak: Number.isFinite(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
    lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
    completedExercises: Array.isArray(parsed.completedExercises)
      ? [...new Set(parsed.completedExercises.filter((id) => typeof id === 'string'))]
      : [],
    weakSpots: Array.isArray(parsed.weakSpots)
      ? [...new Set(parsed.weakSpots.filter((id) => typeof id === 'string'))]
      : [],
    theme: parsed.theme === 'light' ? 'light' : 'dark',
    lang: parsed.lang === 'ru' ? 'ru' : 'en',
    examsPassed: Number.isFinite(parsed.examsPassed) && parsed.examsPassed >= 0 ? Math.floor(parsed.examsPassed) : 0,
    bestExamPct: Number.isFinite(parsed.bestExamPct) && parsed.bestExamPct >= 0
      ? Math.min(100, Math.round(parsed.bestExamPct))
      : 0,
  };
}

export function loadState(storage) {
  if (!storage) return createDefaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, storage) {
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState(storage) {
  const fresh = createDefaultState();
  if (storage) {
    storage.removeItem(STORAGE_KEY);
  }
  return fresh;
}

export function recordAttempt(state, { exerciseId, isCorrect, xp = 20, today = getTodayIsoDate() }) {
  const completed = new Set(state.completedExercises);
  const weak = new Set(state.weakSpots);

  let nextXp = state.xp;
  let nextStreak = state.streak;
  let nextLastActive = state.lastActiveDate;

  const gap = diffDays(state.lastActiveDate, today);
  if (gap === null) {
    nextStreak = 1;
    nextLastActive = today;
  } else if (gap === 1) {
    nextStreak = state.streak + 1;
    nextLastActive = today;
  } else if (gap > 1) {
    nextStreak = 1;
    nextLastActive = today;
  }

  if (isCorrect) {
    if (!completed.has(exerciseId)) {
      completed.add(exerciseId);
      nextXp += xp;
    }
    weak.delete(exerciseId);
  } else {
    weak.add(exerciseId);
  }

  return {
    ...state,
    xp: nextXp,
    streak: nextStreak,
    lastActiveDate: nextLastActive,
    completedExercises: [...completed],
    weakSpots: [...weak],
  };
}

export function isLessonComplete(state, lesson) {
  if (!lesson || !Array.isArray(lesson.exercises) || lesson.exercises.length === 0) {
    return false;
  }
  const done = new Set(state.completedExercises);
  return lesson.exercises.every((ex) => done.has(ex.id));
}

export function recordExamResult(state, { score, total }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = pct >= 70;
  return {
    ...state,
    examsPassed: state.examsPassed + (passed ? 1 : 0),
    bestExamPct: Math.max(state.bestExamPct, pct),
  };
}

export function exportState(state) {
  return JSON.stringify(normalizeState(state), null, 2);
}

export function parseImportedState(jsonText) {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    return normalizeState(parsed);
  } catch {
    return null;
  }
}

export function computeAchievements(state, lessons = []) {
  const completedLessons = lessons.filter((l) => isLessonComplete(state, l)).length;
  const totalLessons = lessons.length;
  const doneCount = state.completedExercises.length;

  return [
    {
      id: 'first-step',
      icon: '\u2728',
      en: { title: 'First Step', desc: 'Complete your first exercise' },
      ru: { title: 'Первый шаг', desc: 'Решите первое задание' },
      unlocked: doneCount >= 1,
    },
    {
      id: 'lesson-master',
      icon: '\uD83D\uDCD8',
      en: { title: 'Chapter Closed', desc: 'Finish any full lesson' },
      ru: { title: 'Урок закрыт', desc: 'Завершите любой урок целиком' },
      unlocked: completedLessons >= 1,
    },
    {
      id: 'halfway',
      icon: '\uD83D\uDE80',
      en: { title: 'Halfway Hero', desc: 'Complete 6 lessons' },
      ru: { title: 'Половина пути', desc: 'Завершите 6 уроков' },
      unlocked: completedLessons >= 6,
    },
    {
      id: 'streak-3',
      icon: '\uD83D\uDD25',
      en: { title: 'On Fire', desc: 'Reach a 3-day streak' },
      ru: { title: 'В ударе', desc: 'Достигните стрика 3 дня' },
      unlocked: state.streak >= 3,
    },
    {
      id: 'exam-pro',
      icon: '\uD83C\uDFC6',
      en: { title: 'Exam Ready', desc: 'Pass an exam with 70%+' },
      ru: { title: 'Экзамен сдан', desc: 'Пройдите экзамен на 70%+' },
      unlocked: state.examsPassed >= 1,
    },
    {
      id: 'java-graduate',
      icon: '\uD83C\uDF93',
      en: { title: 'Java Graduate', desc: 'Complete all lessons' },
      ru: { title: 'Выпускник Java', desc: 'Завершите все уроки' },
      unlocked: totalLessons > 0 && completedLessons >= totalLessons,
    },
  ];
}
