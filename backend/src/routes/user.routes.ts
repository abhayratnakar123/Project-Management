import { Router, Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { requireAuth } from '../middlewares/auth.middleware';
import { userRepository } from '../repositories/user.repository';
import { catchAsync } from '../utils/catchAsync';
import { AppError } from '../utils/AppError';

const router = Router();

// Search users by name or email
router.get(
  '/search',
  requireAuth,
  catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { q, limit = '10' } = req.query;

    if (!q || typeof q !== 'string') {
      return next(new AppError('Search query is required', 400));
    }

    const searchLimit = parseInt(limit as string, 10) || 10;
    const searchRegex = new RegExp(q, 'i'); // Case-insensitive search

    const users = await userRepository.find(
      {
        $or: [
          { name: { $regex: searchRegex } },
          { email: { $regex: searchRegex } },
        ],
      },
      { limit: searchLimit }
    );

    // Remove sensitive information
    const sanitizedUsers = users.map((user) => ({
      _id: user._id,
      name: user.name,
      email: user.email,
    }));

    res.status(200).json({
      success: true,
      data: sanitizedUsers,
    });
  })
);

// Get current user profile
router.get(
  '/me',
  requireAuth,
  catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    const user = await userRepository.findById(req.user._id);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  })
);

// Get user by ID
router.get(
  '/:id',
  requireAuth,
  catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await userRepository.findById(req.params.id?.[0]);

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  })
);

export default router;