import { ApiError, postJson } from './apiClient';

export async function login(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  let payload;
  try {
    payload = await postJson('/auth/login', {
      email: normalizedEmail,
      password,
    });
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.code === 'INVALID_CREDENTIALS')) {
      throw new ApiError('Email or password is incorrect.', {
        status: error.status,
        code: error.code,
        kind: error.kind,
      });
    }
    throw error;
  }

  const user = payload.data?.user;
  const tokens = payload.data?.tokens;
  if (
    !user ||
    typeof user.id !== 'string' ||
    !user.id.trim() ||
    typeof user.email !== 'string' ||
    !user.email.trim() ||
    typeof user.role !== 'string' ||
    !user.role.trim()
  ) {
    throw new ApiError('The server returned an incomplete account response.', {
      status: 200,
      code: 'INVALID_RESPONSE',
      kind: 'server',
    });
  }
  if (
    typeof tokens?.accessToken !== 'string' ||
    !tokens.accessToken.trim() ||
    typeof tokens?.refreshToken !== 'string' ||
    !tokens.refreshToken.trim()
  ) {
    throw new ApiError('The server returned incomplete sign-in tokens.', {
      status: 200,
      code: 'INVALID_RESPONSE',
      kind: 'server',
    });
  }
  if (!Number.isFinite(tokens.expiresInSeconds) || tokens.expiresInSeconds <= 0) {
    throw new ApiError('The server returned an invalid token expiry.', {
      status: 200,
      code: 'INVALID_RESPONSE',
      kind: 'server',
    });
  }

  return {
    user,
    tokens: {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresInSeconds: tokens.expiresInSeconds,
    },
  };
}

export async function requestStudentRegistrationChallenge(email) {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = await postJson('/auth/register/challenge', {
    email: normalizedEmail,
    role: 'STUDENT',
  });
  return { message: payload.message || `Verification code sent to ${normalizedEmail}.` };
}

export async function registerStudent({ firstName, lastName, password, challengeToken }) {
  const payload = await postJson('/auth/register/student', {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    password,
    role: 'STUDENT',
    challengeToken: challengeToken.trim(),
  });
  return {
    message: payload.message || 'Account created. Return to sign in.',
    user: payload.data?.user ?? null,
  };
}

export async function requestForgotPassword(email) {
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const payload = await postJson('/auth/forgot-password', { email: normalizedEmail });
    if (payload.data?.accepted !== true) {
      throw new ApiError('The reset request was not accepted.', { code: 'INVALID_RESPONSE' });
    }
    return {
      message: typeof payload.message === 'string' && payload.message.trim()
        ? payload.message
        : 'If an account exists for this email, a password reset request has been accepted.',
    };
  } catch (error) {
    if (error instanceof ApiError && error.kind === 'network') {
      throw new ApiError('Could not connect. Check your internet connection and try again.', {
        code: 'NETWORK_ERROR',
        kind: 'network',
      });
    }
    throw new ApiError('We could not submit the request. Please try again.', {
      status: error instanceof ApiError ? error.status : 0,
      code: error instanceof ApiError ? error.code : 'API_ERROR',
      kind: error instanceof ApiError ? error.kind : 'server',
    });
  }
}
