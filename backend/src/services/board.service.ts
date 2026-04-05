import { Board } from '../models/board.model';
import { Project } from '../models/project.model';
import { TaskModel } from '../models/task.model';
import { AppError } from '../utils/AppError';
import { BaseRepository } from '../repositories/base.repository';

class BoardRepository extends BaseRepository<any> {
  constructor() {
    super(Board);
  }
}
const boardRepository = new BoardRepository();

class BoardService {
  async createBoard(userId: string, projectId: string, data: any) {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isMember = project.owner.toString() === userId || project.members.some((m) => m.toString() === userId);
    if (!isMember) throw new AppError('Forbidden', 403);

    const board = await boardRepository.create({
      ...data,
      projectId,
      createdBy: userId,
    });
    return board;
  }

  async getBoardsByProject(projectId: string, userId: string) {
    const project = await Project.findById(projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isMember = project.owner.toString() === userId || project.members.some((m) => m.toString() === userId);
    if (!isMember) throw new AppError('Forbidden', 403);

    return boardRepository.find({ projectId }, { sort: { createdAt: 1 } });
  }

  async getBoardById(boardId: string, userId: string) {
    const board = await boardRepository.findById(boardId);
    if (!board) throw new AppError('Board not found', 404);

    const project = await Project.findById(board.projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isMember = project.owner.toString() === userId || project.members.some((m) => m.toString() === userId);
    if (!isMember) throw new AppError('Forbidden', 403);

    return board;
  }

  async updateBoard(boardId: string, userId: string, data: any) {
    const board = await boardRepository.findById(boardId);
    if (!board) throw new AppError('Board not found', 404);

    const project = await Project.findById(board.projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isMember = project.owner.toString() === userId || project.members.some((m) => m.toString() === userId);
    if (!isMember) throw new AppError('Forbidden', 403);

    const updatedBoard = await boardRepository.updateById(boardId, data);
    return updatedBoard;
  }

  async deleteBoard(boardId: string, userId: string) {
    const board = await boardRepository.findById(boardId);
    if (!board) throw new AppError('Board not found', 404);

    const project = await Project.findById(board.projectId);
    if (!project) throw new AppError('Project not found', 404);

    const isMember = project.owner.toString() === userId || project.members.some((m) => m.toString() === userId);
    if (!isMember) throw new AppError('Forbidden', 403);

    await TaskModel.deleteMany({ boardId });
    await boardRepository.deleteById(boardId);
    return true;
  }
}

export const boardService = new BoardService();
