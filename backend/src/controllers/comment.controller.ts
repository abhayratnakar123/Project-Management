// Comment Controller & Service Setup
import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';
import { CommentModel } from '../models/comment.model';
import { AppError } from '../utils/AppError';
import { Activity } from '../models/activity.model';
import { TaskModel } from '../models/task.model';

export const getComments = catchAsync(async (req: Request, res: Response) => {
  const taskId = req.params.taskId as string;
  const comments = await CommentModel.find({ taskId })
    .populate('authorId', 'name email avatar')
    .sort({ createdAt: -1 });

  sendSuccess(res, 200, 'Comments retrieved successfully', { comments });
});

export const createComment = catchAsync(async (req: AuthRequest, res: Response) => {
  const { text } = req.body;
  if (!text) throw new AppError('Comment text is required', 400);

  const taskId = req.params.taskId as string;
  const task = await TaskModel.findById(taskId);
  if (!task) throw new AppError('Task not found', 404);

  const comment = await CommentModel.create({
    text,
    taskId: taskId as any,
    authorId: req.user._id,
  });

  await Activity.create({
    action: 'COMMENT_ADDED',
    userId: req.user._id,
    entityId: taskId as any,
    entityType: 'Task',
    details: { text },
  });

  const populatedComment = await CommentModel.findById(comment._id).populate('authorId', 'name email avatar');
  sendSuccess(res, 201, 'Comment added', { comment: populatedComment });
});
