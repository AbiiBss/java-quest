export const EXAM_DEFAULT_COUNT = 10;
export const EXAM_DEFAULT_SECONDS = 300;

export function pickExamQuestions(allItems, count = EXAM_DEFAULT_COUNT, randomFn = Math.random) {
  const pool = [...allItems];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

export function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function summarizeExamResults(questions, answers) {
  const byLesson = new Map();
  let correct = 0;
  let missedIds = [];

  questions.forEach((item, idx) => {
    const lessonId = item.lesson.id;
    const isCorrect = answers[idx] === item.exercise.answerIndex;
    if (isCorrect) {
      correct += 1;
    } else {
      missedIds.push(item.exercise.id);
    }

    const entry = byLesson.get(lessonId) || {
      lesson: item.lesson,
      correct: 0,
      total: 0,
    };
    entry.total += 1;
    if (isCorrect) entry.correct += 1;
    byLesson.set(lessonId, entry);
  });

  const total = questions.length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    correct,
    total,
    accuracy,
    missedIds,
    breakdown: [...byLesson.values()],
  };
}
