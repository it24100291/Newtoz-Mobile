const DEFAULT_API_BASE_URL = 'https://newtoz.com/api/v1';

function getApiBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;
  return configured.replace(/\/+$/, '');
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', kind = 'server' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.kind = kind;
  }
}

export async function postJson(path, body) {
  let response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not connect. Check your internet connection and try again.', {
      code: 'NETWORK_ERROR',
      kind: 'network',
    });
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || payload.success !== true) {
    const code = payload && typeof payload.code === 'string' ? payload.code : 'API_ERROR';
    const message = response.status >= 500
      ? 'The service is unavailable right now. Please try again later.'
      : payload && typeof payload.message === 'string'
        ? payload.message
        : 'The request could not be completed. Please try again.';

    throw new ApiError(message, {
      status: response.status,
      code,
      kind: response.status >= 500 ? 'server' : 'auth',
    });
  }

  return payload;
}
