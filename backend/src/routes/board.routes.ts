import { Router } from 'express';
import { createBoard, getBoards, getBoard, updateBoard, deleteBoard } from '../controllers/board.controller';
import { createTask, getTasks } from '../controllers/task.controller';
import { validate } from '../middlewares/validate.middleware';
import { createBoardSchema, updateBoardSchema } from '../validators/board.validator';
import { createTaskSchema, taskQuerySchema } from '../validators/task.validator';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

// Board management
router.get('/:id', requireAuth, getBoard);
router.put('/:id', requireAuth, validate(updateBoardSchema), updateBoard);
router.delete('/:id', requireAuth, deleteBoard);

// Task management inside board
router.post('/:boardId/tasks', requireAuth, validate(createTaskSchema), createTask);
router.get('/:boardId/tasks', requireAuth, validate(taskQuerySchema), getTasks);

export default router;
