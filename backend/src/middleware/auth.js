import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { verifyAccessToken } from '../utils/token.js';

const getBearerToken = (req) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.split(' ')[1];
};

export const protect = catchAsync(async (req, res, next) => {
  const token = getBearerToken(req);

  if (!token) {
    return next(new AppError('You must be logged in to access this route.', 401, 'AUTH_REQUIRED'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return next(new AppError('Invalid or expired access token.', 401, 'INVALID_ACCESS_TOKEN'));
  }

  const user = await User.findById(decoded.sub).select('+isActive');
  if (!user || !user.isActive) {
    return next(new AppError('The user belonging to this token no longer exists.', 401, 'USER_NOT_FOUND'));
  }

  req.user = user;
  return next();
});

export const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403, 'FORBIDDEN'));
    }

    return next();
  };
