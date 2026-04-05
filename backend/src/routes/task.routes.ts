import { Router } from 'express';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/task.controller';
import { getComments, createComment } from '../controllers/comment.controller';
import { validate } from '../middlewares/validate.middleware';
import { createTaskSchema, updateTaskSchema, taskQuerySchema } from '../validators/task.validator';
import { requireAuth } from '../middlewares/auth.middleware';
import { Activity } from '../models/activity.model';
import { sendSuccess } from '../utils/response';

const router = Router();
router.use(requireAuth);

router.post('/', validate(createTaskSchema), createTask);
router.get('/', validate(taskQuerySchema), getTasks);
router.patch('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

// Comments
router.get('/:taskId/comments', getComments);
router.post('/:taskId/comments', createComment);

// Activity
router.get('/:taskId/activity', async (req, res) => {
  const activities = await Activity.find({ entityId: req.params.taskId, entityType: 'Task' })
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  sendSuccess(res, 200, 'Activity logs retrieved', { activities });
});

export default router;
