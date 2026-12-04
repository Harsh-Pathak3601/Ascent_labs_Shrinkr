import { env } from '../config/env.js';
import {
  changeUserPassword,
  deleteUserAccount,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
  updateUserProfile,
} from '../services/authService.js';

function setAuthCookie(res, token, rememberMe = true) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: rememberMe ? 7 * 24 * 60 * 60 * 1000 : undefined,
    path: '/',
  });
}

export async function register(req, res, next) {
  try {
    const { user, token } = await registerUser(req.body);
    setAuthCookie(res, token, true);
    res.status(201).json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, rememberMe } = req.body;
    const { user, token } = await loginUser({ email, password });
    setAuthCookie(res, token, rememberMe);
    res.status(200).json({
      success: true,
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'lax',
    path: '/',
  });
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function getMe(req, res) {
  res.status(200).json({
    success: true,
    data: { user: req.user.toJSON() },
  });
}

export async function updateProfile(req, res, next) {
  try {
    const user = await updateUserProfile(req.user._id, req.body);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    await changeUserPassword(req.user._id, req.body);
    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { resetToken } = await requestPasswordReset(req.body.email);
    const response = {
      success: true,
      message: 'If an account exists for that email, a password reset link has been generated.',
    };
    if (env.nodeEnv !== 'production' && resetToken) {
      response.previewResetToken = resetToken;
    }
    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    await resetUserPassword(req.body);
    res.status(200).json({
      success: true,
      message: 'Password has been reset. You may now sign in.',
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await deleteUserAccount(req.user._id);
    res.clearCookie(env.cookieName, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'lax',
      path: '/',
    });
    res.status(200).json({
      success: true,
      message: 'Account and associated links deleted.',
    });
  } catch (err) {
    next(err);
  }
}
