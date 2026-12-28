import { normalizeState } from './progress.js';

export const SESSION_STORAGE_KEY = 'java-quest:session:v1';

function normalizeBaseUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function isCloudConfigured(config) {
  return Boolean(
    config &&
      normalizeBaseUrl(config.url).startsWith('https://') &&
      String(config.anonKey || '').trim().length > 10,
  );
}

export function loadSession(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.accessToken || !parsed.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session, storage) {
  if (!storage) return;
  if (!session) {
    storage.removeItem(SESSION_STORAGE_KEY);
    return;
  }
  storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(storage) {
  if (!storage) return;
  storage.removeItem(SESSION_STORAGE_KEY);
}

function buildAuthHeaders(config, accessToken = null) {
  const headers = {
    apikey: config.anonKey,
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  return headers;
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractError(data, fallback) {
  if (!data || typeof data !== 'object') return fallback;
  return data.error_description || data.msg || data.message || data.error || fallback;
}

function toSessionObject(data) {
  if (!data || !data.access_token || !data.user?.id) return null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || null,
    expiresAt: data.expires_at || null,
    user: {
      id: data.user.id,
      email: data.user.email || '',
    },
  };
}

export async function signUp(config, email, password, fetchFn = fetch) {
  if (!isCloudConfigured(config)) {
    throw new Error('Supabase is not configured yet.');
  }
  const baseUrl = normalizeBaseUrl(config.url);
  const res = await fetchFn(`${baseUrl}/auth/v1/signup`, {
    method: 'POST',
    headers: buildAuthHeaders(config),
    body: JSON.stringify({ email: email.trim(), password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractError(data, 'Sign up failed.'));
  }
  const session = toSessionObject(data);
  return {
    session,
    needsEmailConfirmation: !session,
    email: data?.user?.email || email.trim(),
  };
}

export async function signIn(config, email, password, fetchFn = fetch) {
  if (!isCloudConfigured(config)) {
    throw new Error('Supabase is not configured yet.');
  }
  const baseUrl = normalizeBaseUrl(config.url);
  const res = await fetchFn(`${baseUrl}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: buildAuthHeaders(config),
    body: JSON.stringify({ email: email.trim(), password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractError(data, 'Invalid email or password.'));
  }
  const session = toSessionObject(data);
  if (!session) {
    throw new Error('Server did not return a valid session.');
  }
  return session;
}

export async function signOut(config, accessToken, fetchFn = fetch) {
  if (!isCloudConfigured(config) || !accessToken) return;
  const baseUrl = normalizeBaseUrl(config.url);
  try {
    await fetchFn(`${baseUrl}/auth/v1/logout`, {
      method: 'POST',
      headers: buildAuthHeaders(config, accessToken),
    });
  } catch {
    // Clearing local session is still enough if logout network call fails.
  }
}

export async function fetchUserProgress(config, session, fetchFn = fetch) {
  if (!isCloudConfigured(config) || !session?.accessToken || !session?.user?.id) {
    return null;
  }
  const baseUrl = normalizeBaseUrl(config.url);
  const userId = encodeURIComponent(session.user.id);
  const res = await fetchFn(
    `${baseUrl}/rest/v1/user_progress?user_id=eq.${userId}&select=state,updated_at`,
    {
      method: 'GET',
      headers: buildAuthHeaders(config, session.accessToken),
    },
  );
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    const err = new Error(extractError(data, 'Failed to load cloud progress.'));
    err.status = res.status;
    throw err;
  }
  if (!Array.isArray(data) || data.length === 0 || !data[0]?.state) {
    return null;
  }
  return normalizeState(data[0].state);
}

export async function pushUserProgress(config, session, state, fetchFn = fetch) {
  if (!isCloudConfigured(config) || !session?.accessToken || !session?.user?.id) {
    return false;
  }
  const baseUrl = normalizeBaseUrl(config.url);
  const res = await fetchFn(`${baseUrl}/rest/v1/user_progress?on_conflict=user_id`, {
    method: 'POST',
    headers: {
      ...buildAuthHeaders(config, session.accessToken),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify({
      user_id: session.user.id,
      state: normalizeState(state),
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const data = await parseJsonSafe(res);
    const err = new Error(extractError(data, 'Failed to save cloud progress.'));
    err.status = res.status;
    throw err;
  }
  return true;
}

export function mergeProgressStates(localState, cloudState) {
  const local = normalizeState(localState);
  if (!cloudState) return local;
  const cloud = normalizeState(cloudState);

  const completed = [...new Set([...cloud.completedExercises, ...local.completedExercises])];
  const weakSet = new Set([...cloud.weakSpots, ...local.weakSpots]);
  for (const id of completed) {
    weakSet.delete(id);
  }

  let lastActiveDate = cloud.lastActiveDate;
  if (local.lastActiveDate && (!lastActiveDate || local.lastActiveDate > lastActiveDate)) {
    lastActiveDate = local.lastActiveDate;
  }

  return normalizeState({
    xp: Math.max(cloud.xp, local.xp),
    streak: Math.max(cloud.streak, local.streak),
    lastActiveDate,
    completedExercises: completed,
    weakSpots: [...weakSet],
    theme: local.theme,
    lang: local.lang,
    examsPassed: Math.max(cloud.examsPassed, local.examsPassed),
    bestExamPct: Math.max(cloud.bestExamPct, local.bestExamPct),
  });
}
