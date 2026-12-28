import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isCloudConfigured,
  loadSession,
  saveSession,
  clearSession,
  signIn,
  signUp,
  fetchUserProgress,
  pushUserProgress,
  mergeProgressStates,
} from '../js/core/cloud.js';
import { createDefaultState } from '../js/core/progress.js';

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const VALID_CONFIG = {
  url: 'https://example-project.supabase.co',
  anonKey: 'anon-public-key-123456',
};

test('isCloudConfigured validates url and anonKey', () => {
  assert.equal(isCloudConfigured({ url: '', anonKey: '' }), false);
  assert.equal(isCloudConfigured({ url: 'http://insecure.local', anonKey: '123456789012' }), false);
  assert.equal(isCloudConfigured(VALID_CONFIG), true);
});

test('session storage round-trips and clears cleanly', () => {
  const storage = createMemoryStorage();
  const sample = { accessToken: 'tok', user: { id: 'u-1', email: 'a@b.com' } };
  saveSession(sample, storage);
  assert.deepEqual(loadSession(storage), sample);
  clearSession(storage);
  assert.equal(loadSession(storage), null);
});

test('signUp handles email confirmation vs instant session', async () => {
  const mockConfirm = async () => ({
    ok: true,
    text: async () => JSON.stringify({ user: { id: 'u-1', email: 'a@b.com' } }),
  });
  const res1 = await signUp(VALID_CONFIG, 'a@b.com', 'secret123', mockConfirm);
  assert.equal(res1.needsEmailConfirmation, true);
  assert.equal(res1.session, null);

  const mockInstant = async () => ({
    ok: true,
    text: async () =>
      JSON.stringify({ access_token: 'abc', user: { id: 'u-2', email: 'b@c.com' } }),
  });
  const res2 = await signUp(VALID_CONFIG, 'b@c.com', 'secret123', mockInstant);
  assert.equal(res2.needsEmailConfirmation, false);
  assert.equal(res2.session.accessToken, 'abc');
});

test('signIn returns session and throws clear error on failure', async () => {
  const okFetch = async () => ({
    ok: true,
    text: async () =>
      JSON.stringify({ access_token: 'jwt-1', user: { id: 'u-1', email: 'a@b.com' } }),
  });
  const session = await signIn(VALID_CONFIG, 'a@b.com', 'password', okFetch);
  assert.equal(session.user.id, 'u-1');

  const badFetch = async () => ({
    ok: false,
    text: async () => JSON.stringify({ error_description: 'Invalid login credentials' }),
  });
  await assert.rejects(
    () => signIn(VALID_CONFIG, 'a@b.com', 'wrong', badFetch),
    /Invalid login credentials/,
  );
});

test('fetchUserProgress and pushUserProgress talk to PostgREST endpoints', async () => {
  const session = { accessToken: 'jwt-1', user: { id: 'u-1', email: 'a@b.com' } };
  const calls = [];

  const getFetch = async (url, init) => {
    calls.push({ url, method: init.method });
    return {
      ok: true,
      text: async () => JSON.stringify([{ state: { xp: 140, completedExercises: ['hello-1'] } }]),
    };
  };
  const loaded = await fetchUserProgress(VALID_CONFIG, session, getFetch);
  assert.equal(loaded.xp, 140);
  assert.deepEqual(loaded.completedExercises, ['hello-1']);
  assert.match(calls[0].url, /user_id=eq\.u-1/);

  const postFetch = async (url, init) => {
    calls.push({ url, method: init.method, body: JSON.parse(init.body) });
    return { ok: true, text: async () => '' };
  };
  const saved = await pushUserProgress(VALID_CONFIG, session, { ...createDefaultState(), xp: 200 }, postFetch);
  assert.equal(saved, true);
  assert.equal(calls[1].body.user_id, 'u-1');
  assert.equal(calls[1].body.state.xp, 200);
});

test('mergeProgressStates unions exercises and preserves highest stats', () => {
  const local = {
    ...createDefaultState(),
    xp: 40,
    streak: 1,
    completedExercises: ['hello-1', 'var-1'],
    weakSpots: ['op-1'],
    lang: 'ru',
  };
  const cloud = {
    ...createDefaultState(),
    xp: 120,
    streak: 4,
    lastActiveDate: '2026-12-28',
    completedExercises: ['hello-1', 'op-1'],
    weakSpots: ['loops-1'],
    examsPassed: 2,
    bestExamPct: 90,
  };

  const merged = mergeProgressStates(local, cloud);
  assert.equal(merged.xp, 120);
  assert.equal(merged.streak, 4);
  assert.equal(merged.examsPassed, 2);
  assert.equal(merged.bestExamPct, 90);
  assert.equal(merged.lang, 'ru');
  assert.deepEqual(merged.completedExercises.sort(), ['hello-1', 'op-1', 'var-1']);
  // op-1 is completed in cloud, so it must be removed from weakSpots
  assert.deepEqual(merged.weakSpots, ['loops-1']);
});
