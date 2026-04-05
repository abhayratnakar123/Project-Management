import { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createTask = catchAsync(async (req: AuthRequest, res: Response) => {
  // If mounted on /boards/:boardId/tasks, merge it
  if (req.params.boardId) {
    req.body.boardId = req.params.boardId;
  }
  const task = await taskService.createTask(req.user._id.toString(), req.body);
  sendSuccess(res, 201, 'Task created successfully', { task });
});

export const getTasks = catchAsync(async (req: Request, res: Response) => {
  if (req.params.boardId) {
    req.query.boardId = req.params.boardId;
  }
  const result = await taskService.getTasks(req.query);
  const fs = require('fs');
  fs.appendFileSync('task-debug.log', `GET TASKS FOR BOARD: ${req.params.boardId} RETURNED ${result.tasks.length} TASKS\n`);
  sendSuccess(res, 200, 'Tasks retrieved successfully', result);
});

export const updateTask = catchAsync(async (req: AuthRequest, res: Response) => {
  const task = await taskService.updateTask(req.params.id as string, req.user._id.toString(), req.body);
  sendSuccess(res, 200, 'Task updated successfully', { task });
});

export const deleteTask = catchAsync(async (req: Request, res: Response) => {
  await taskService.deleteTask(req.params.id as string);
  sendSuccess(res, 200, 'Task deleted successfully');
});
