export const STORAGE_KEY = 'java-quest:progress:v1';

export function createDefaultState() {
  return {
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    completedExercises: [],
    weakSpots: [],
    theme: 'dark',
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

export function loadState(storage) {
  if (!storage) return createDefaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createDefaultState();

    return {
      xp: Number.isFinite(parsed.xp) && parsed.xp >= 0 ? parsed.xp : 0,
      streak: Number.isFinite(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      completedExercises: Array.isArray(parsed.completedExercises)
        ? parsed.completedExercises.filter((id) => typeof id === 'string')
        : [],
      weakSpots: Array.isArray(parsed.weakSpots)
        ? parsed.weakSpots.filter((id) => typeof id === 'string')
        : [],
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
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
