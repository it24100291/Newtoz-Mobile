import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'newtoz.accessToken';
const REFRESH_TOKEN_KEY = 'newtoz.refreshToken';
const USER_KEY = 'newtoz.user';
const EXPIRY_KEY = 'newtoz.accessTokenExpiresAt';

export class TokenStorageError extends Error {
  constructor() {
    super('Could not securely save or load your sign-in. Please try again.');
    this.name = 'TokenStorageError';
  }
}

function requireNonEmptyString(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TokenStorageError();
  }
  return value;
}

async function writeSecureString(key, value) {
  const safeValue = requireNonEmptyString(value);
  try {
    await SecureStore.setItemAsync(key, safeValue);
  } catch {
    throw new TokenStorageError();
  }
}

async function readSecureString(key) {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    throw new TokenStorageError();
  }
}

async function deleteSecureValue(key) {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    throw new TokenStorageError();
  }
}

export async function saveTokens({ accessToken, refreshToken, expiresInSeconds }) {
  requireNonEmptyString(accessToken);
  requireNonEmptyString(refreshToken);
  if (!Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0) {
    throw new TokenStorageError();
  }
  const expiresAt = String(Date.now() + expiresInSeconds * 1000);

  try {
    await writeSecureString(ACCESS_TOKEN_KEY, accessToken);
    await writeSecureString(REFRESH_TOKEN_KEY, refreshToken);
    await writeSecureString(EXPIRY_KEY, expiresAt);
  } catch {
    try { await clearTokens(); } catch { /* Keep the storage error generic. */ }
    throw new TokenStorageError();
  }
}

export async function getTokens() {
  const [accessToken, refreshToken, expiresAtValue] = await Promise.all([
    readSecureString(ACCESS_TOKEN_KEY),
    readSecureString(REFRESH_TOKEN_KEY),
    readSecureString(EXPIRY_KEY),
  ]);

  const expiresAt = Number(expiresAtValue);
  if (!accessToken || !refreshToken || !Number.isFinite(expiresAt)) return null;
  if (expiresAt <= Date.now()) {
    await clearTokens();
    return null;
  }
  return { accessToken, refreshToken, expiresAt };
}

export async function clearTokens() {
  await Promise.all([
    deleteSecureValue(ACCESS_TOKEN_KEY),
    deleteSecureValue(REFRESH_TOKEN_KEY),
    deleteSecureValue(EXPIRY_KEY),
  ]);
}

export async function saveSession({ accessToken, refreshToken, expiresInSeconds, user }) {
  try {
    await saveTokens({ accessToken, refreshToken, expiresInSeconds });
    if (!user || typeof user !== 'object' || Array.isArray(user)) throw new TokenStorageError();
    const serializedUser = JSON.stringify(user);
    await writeSecureString(USER_KEY, serializedUser);
  } catch {
    try { await clearSession(); } catch { /* Keep the storage error generic. */ }
    throw new TokenStorageError();
  }
}

export async function getSession() {
  const [tokens, serializedUser] = await Promise.all([
    getTokens(),
    readSecureString(USER_KEY),
  ]);
  if (!tokens || !serializedUser) return null;
  try {
    const user = JSON.parse(serializedUser);
    if (!user || typeof user.id !== 'string' || typeof user.role !== 'string') return null;
    return { ...tokens, user };
  } catch {
    return null;
  }
}

export async function clearSession() {
  await Promise.all([
    deleteSecureValue(USER_KEY),
    clearTokens(),
  ]);
}
