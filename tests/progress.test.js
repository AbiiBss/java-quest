import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultState,
  loadState,
  saveState,
  recordAttempt,
  getLevel,
  isLessonComplete,
  resetState,
} from '../js/core/progress.js';

function createMemoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

test('loadState falls back to default on missing or corrupted JSON', () => {
  const emptyStorage = createMemoryStorage();
  const s1 = loadState(emptyStorage);
  assert.equal(s1.xp, 0);
  assert.equal(s1.streak, 0);
  assert.deepEqual(s1.completedExercises, []);
  assert.deepEqual(s1.weakSpots, []);

  const badStorage = createMemoryStorage({ 'java-quest:progress:v1': '{not-json' });
  const s2 = loadState(badStorage);
  assert.equal(s2.xp, 0);
  assert.equal(s2.theme, 'dark');
});

test('awards XP once per exercise and calculates levels', () => {
  let state = createDefaultState();
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: true, xp: 50, today: '2026-12-28' });
  assert.equal(state.xp, 50);
  assert.equal(getLevel(state.xp), 1);

  // Repeating the same exercise must not farm XP
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: true, xp: 50, today: '2026-12-28' });
  assert.equal(state.xp, 50);

  state = recordAttempt(state, { exerciseId: 'ex-2', isCorrect: true, xp: 50, today: '2026-12-28' });
  assert.equal(state.xp, 100);
  assert.equal(getLevel(state.xp), 2);
});

test('updates daily streak correctly across same day, next day, and gap', () => {
  let state = createDefaultState();
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: true, xp: 10, today: '2026-12-28' });
  assert.equal(state.streak, 1);

  // Same day does not double-increment
  state = recordAttempt(state, { exerciseId: 'ex-2', isCorrect: true, xp: 10, today: '2026-12-28' });
  assert.equal(state.streak, 1);

  // Consecutive day increments
  state = recordAttempt(state, { exerciseId: 'ex-3', isCorrect: true, xp: 10, today: '2026-12-29' });
  assert.equal(state.streak, 2);

  // Missing a day resets streak to 1
  state = recordAttempt(state, { exerciseId: 'ex-4', isCorrect: true, xp: 10, today: '2027-01-01' });
  assert.equal(state.streak, 1);
});

test('tracks weak spots on wrong answers and clears them on right answers', () => {
  let state = createDefaultState();
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: false, xp: 20, today: '2026-12-28' });
  assert.deepEqual(state.weakSpots, ['ex-1']);
  assert.equal(state.xp, 0);

  // Duplicate wrong answer does not duplicate ID in weakSpots
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: false, xp: 20, today: '2026-12-28' });
  assert.deepEqual(state.weakSpots, ['ex-1']);

  // Correct answer clears it from weakSpots and awards XP once
  state = recordAttempt(state, { exerciseId: 'ex-1', isCorrect: true, xp: 20, today: '2026-12-28' });
  assert.deepEqual(state.weakSpots, []);
  assert.deepEqual(state.completedExercises, ['ex-1']);
  assert.equal(state.xp, 20);
});

test('isLessonComplete returns true only when all lesson exercises are done', () => {
  const lesson = { exercises: [{ id: 'a' }, { id: 'b' }] };
  let state = createDefaultState();
  assert.equal(isLessonComplete(state, lesson), false);
  state = recordAttempt(state, { exerciseId: 'a', isCorrect: true, xp: 10, today: '2026-12-28' });
  assert.equal(isLessonComplete(state, lesson), false);
  state = recordAttempt(state, { exerciseId: 'b', isCorrect: true, xp: 10, today: '2026-12-28' });
  assert.equal(isLessonComplete(state, lesson), true);
});

test('saveState and resetState persist changes to storage', () => {
  const storage = createMemoryStorage();
  let state = createDefaultState();
  state = recordAttempt(state, { exerciseId: 'a', isCorrect: true, xp: 25, today: '2026-12-28' });
  saveState(state, storage);
  assert.equal(loadState(storage).xp, 25);

  const cleared = resetState(storage);
  assert.equal(cleared.xp, 0);
  assert.equal(loadState(storage).xp, 0);
});

test('recordExamResult updates examsPassed and bestExamPct', async () => {
  const { recordExamResult } = await import('../js/core/progress.js');
  let state = createDefaultState();
  state = recordExamResult(state, { score: 6, total: 10 });
  assert.equal(state.examsPassed, 0);
  assert.equal(state.bestExamPct, 60);

  state = recordExamResult(state, { score: 8, total: 10 });
  assert.equal(state.examsPassed, 1);
  assert.equal(state.bestExamPct, 80);

  state = recordExamResult(state, { score: 5, total: 10 });
  assert.equal(state.examsPassed, 1);
  assert.equal(state.bestExamPct, 80);
});

test('exportState and parseImportedState round-trip safely', async () => {
  const { exportState, parseImportedState } = await import('../js/core/progress.js');
  let state = createDefaultState();
  state = recordAttempt(state, { exerciseId: 'hello-1', isCorrect: true, xp: 20, today: '2026-12-28' });
  state.lang = 'ru';

  const raw = exportState(state);
  const parsed = parseImportedState(raw);
  assert.ok(parsed);
  assert.equal(parsed.xp, 20);
  assert.equal(parsed.lang, 'ru');
  assert.deepEqual(parsed.completedExercises, ['hello-1']);

  assert.equal(parseImportedState('not-json'), null);
  assert.equal(parseImportedState('[1,2,3]'), null);
});

test('computeAchievements unlocks badges based on progress', async () => {
  const { computeAchievements } = await import('../js/core/progress.js');
  const fakeLessons = [{ id: 'l1', exercises: [{ id: 'a' }] }];
  let state = createDefaultState();
  const initial = computeAchievements(state, fakeLessons);
  assert.equal(initial.find((a) => a.id === 'first-step').unlocked, false);

  state = recordAttempt(state, { exerciseId: 'a', isCorrect: true, xp: 20, today: '2026-12-28' });
  const updated = computeAchievements(state, fakeLessons);
  assert.equal(updated.find((a) => a.id === 'first-step').unlocked, true);
  assert.equal(updated.find((a) => a.id === 'lesson-master').unlocked, true);
  assert.equal(updated.find((a) => a.id === 'java-graduate').unlocked, true);
});
