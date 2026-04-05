import { Router } from 'express';
import { createProject, getProjects, getProject, updateProject, deleteProject, inviteMember } from '../controllers/project.controller';
import { validate } from '../middlewares/validate.middleware';
import { createProjectSchema, updateProjectSchema, inviteMemberSchema } from '../validators/project.validator';
import { requireAuth, authorizeProjectRole } from '../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.post('/', validate(createProjectSchema), createProject);
router.get('/', getProjects);
router.get('/:id', authorizeProjectRole(['Owner', 'Member']), getProject);
router.patch('/:id', validate(updateProjectSchema), authorizeProjectRole(['Owner']), updateProject);
router.delete('/:id', authorizeProjectRole(['Owner']), deleteProject);

router.post('/:id/invite', validate(inviteMemberSchema), authorizeProjectRole(['Owner']), inviteMember);

import { createBoard, getBoards } from '../controllers/board.controller';
import { createBoardSchema } from '../validators/board.validator';
router.post('/:projectId/boards', authorizeProjectRole(['Owner', 'Member']), validate(createBoardSchema), createBoard);
router.get('/:projectId/boards', authorizeProjectRole(['Owner', 'Member']), getBoards);

export default router;
