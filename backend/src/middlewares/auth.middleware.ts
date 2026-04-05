import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { catchAsync } from '../utils/catchAsync';
import { User } from '../models/user.model';
import { Project } from '../models/project.model';

export interface AuthRequest extends Request {
  user?: any;
}

export const requireAuth = catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
  let token;
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  // Verify token
  const decodedResult = jwt.verify(token, env.JWT_SECRET) as any;

  // Check if user still exists
  const currentUser = await User.findById(decodedResult.id).lean();
  if (!currentUser) {
    return next(new AppError('The user belonging to this token does no longer exist.', 401));
  }

  req.user = currentUser;
  next();
});

export const authorizeProjectRole = (roles: string[]) => {
  return catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    // Assuming project ID is passed in params as :projectId or :id
    const projectId = req.params.projectId || req.params.id;
    if (!projectId) {
      return next(new AppError('Project ID is required for authorization.', 400));
    }

    const project = await Project.findById(projectId).lean();
    if (!project) {
      return next(new AppError('Project not found.', 404));
    }

    // Role check logic:
    // If 'Owner' is required, check if req.user._id equals project.owner
    // If 'Member' is required, check if req.user._id is in project.members or is owner
    const isOwner = project.owner.toString() === req.user._id.toString();
    const isMember = project.members.some((memberId: any) => memberId.toString() === req.user._id.toString());
    console.log(isOwner, isMember);
    let hasRole = false;

    if (roles.includes('Owner') && isOwner) {
      hasRole = true;
    }
    if (roles.includes('Member') && (isOwner || isMember)) {
      hasRole = true;
    }

    if (!hasRole) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }

    next();
  });
};
