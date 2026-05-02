import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import {
  createTokenId,
  getRefreshExpiryDate,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';
import { env } from '../config/env.js';

const refreshCookieName = 'refreshToken';

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: env.cookieSecure ? 'none' : 'lax',
  path: '/api/v1/auth',
};

const sendRefreshCookie = (res, refreshToken, expiresAt) => {
  res.cookie(refreshCookieName, refreshToken, {
    ...refreshCookieOptions,
    expires: expiresAt,
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(refreshCookieName, refreshCookieOptions);
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl,
  role: user.role,
  createdAt: user.createdAt,
});

const issueSession = async (user, req, res, statusCode = 200) => {
  const tokenId = createTokenId();
  const refreshToken = signRefreshToken(user, tokenId);
  const expiresAt = getRefreshExpiryDate();

  user.refreshTokens.push({
    tokenId,
    tokenHash: hashToken(refreshToken),
    expiresAt,
    createdByIp: req.ip,
    userAgent: req.get('user-agent'),
  });
  user.lastLoginAt = new Date();

  await user.save({ validateBeforeSave: false });

  sendRefreshCookie(res, refreshToken, expiresAt);

  res.status(statusCode).json({
    status: 'success',
    accessToken: signAccessToken(user),
    user: publicUser(user),
  });
};

export const register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('An account with that email already exists.', 409, 'EMAIL_IN_USE'));
  }

  const user = await User.create({ name, email, password });
  return issueSession(user, req, res, 201);
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required.', 400, 'MISSING_CREDENTIALS'));
  }

  const user = await User.findOne({ email }).select('+password +refreshTokens +isActive');

  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
  }

  if (!user.isActive) {
    return next(new AppError('This account has been disabled.', 403, 'ACCOUNT_DISABLED'));
  }

  return issueSession(user, req, res);
});

export const refresh = catchAsync(async (req, res, next) => {
  const refreshToken = req.cookies?.[refreshCookieName] || req.body.refreshToken;

  if (!refreshToken) {
    return next(new AppError('Refresh token is required.', 401, 'REFRESH_TOKEN_REQUIRED'));
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    clearRefreshCookie(res);
    return next(new AppError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN'));
  }

  const user = await User.findById(decoded.sub).select('+refreshTokens +isActive');
  if (!user || !user.isActive) {
    clearRefreshCookie(res);
    return next(new AppError('User session is no longer valid.', 401, 'SESSION_INVALID'));
  }

  const tokenHash = hashToken(refreshToken);
  const session = user.refreshTokens.find(
    (storedToken) =>
      storedToken.tokenId === decoded.jti &&
      storedToken.tokenHash === tokenHash &&
      storedToken.expiresAt > new Date(),
  );

  if (!session) {
    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });
    clearRefreshCookie(res);
    return next(new AppError('Refresh token reuse detected. Please login again.', 401, 'TOKEN_REUSE'));
  }

  user.refreshTokens = user.refreshTokens.filter((storedToken) => storedToken.tokenId !== decoded.jti);
  return issueSession(user, req, res);
});

export const logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.[refreshCookieName] || req.body.refreshToken;

  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await User.findByIdAndUpdate(decoded.sub, {
        $pull: {
          refreshTokens: {
            tokenId: decoded.jti,
          },
        },
      });
    } catch {
      // Logout should be idempotent even when a client holds a stale token.
    }
  }

  clearRefreshCookie(res);

  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
});

export const logoutAll = catchAsync(async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, { refreshTokens: [] });
  clearRefreshCookie(res);

  res.status(200).json({
    status: 'success',
    message: 'Logged out from all devices.',
  });
});

export const getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: 'success',
    user: publicUser(req.user),
  });
});
