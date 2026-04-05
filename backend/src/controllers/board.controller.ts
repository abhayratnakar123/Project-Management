import { Request, Response } from 'express';
import { boardService } from '../services/board.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createBoard = catchAsync(async (req: AuthRequest, res: Response) => {
  const board = await boardService.createBoard(req.user._id.toString(), req.params.projectId as string, req.body);
  sendSuccess(res, 201, 'Board created successfully', { board });
});

export const getBoards = catchAsync(async (req: AuthRequest, res: Response) => {
  const boards = await boardService.getBoardsByProject(req.params.projectId as string, req.user._id.toString());
  sendSuccess(res, 200, 'Boards retrieved', { boards });
});

export const getBoard = catchAsync(async (req: AuthRequest, res: Response) => {
  const board = await boardService.getBoardById(req.params.id as string, req.user._id.toString());
  sendSuccess(res, 200, 'Board retrieved', { board });
});

export const updateBoard = catchAsync(async (req: AuthRequest, res: Response) => {
  const board = await boardService.updateBoard(req.params.id as string, req.user._id.toString(), req.body);
  sendSuccess(res, 200, 'Board updated', { board });
});

export const deleteBoard = catchAsync(async (req: AuthRequest, res: Response) => {
  await boardService.deleteBoard(req.params.id as string, req.user._id.toString());
  sendSuccess(res, 200, 'Board deleted');
});
