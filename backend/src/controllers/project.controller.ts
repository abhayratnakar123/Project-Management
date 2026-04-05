import { Request, Response } from 'express';
import { projectService } from '../services/project.service';
import { catchAsync } from '../utils/catchAsync';
import { sendSuccess } from '../utils/response';
import { AuthRequest } from '../middlewares/auth.middleware';

export const createProject = catchAsync(async (req: AuthRequest, res: Response) => {
  const project = await projectService.createProject(req.user._id.toString(), req.body);
  sendSuccess(res, 201, 'Project created successfully', { project });
});

export const getProjects = catchAsync(async (req: AuthRequest, res: Response) => {
  const projects = await projectService.getAllProjects(req.user._id.toString());
  sendSuccess(res, 200, 'Projects retrieved', { projects });
});

export const getProject = catchAsync(async (req: AuthRequest, res: Response) => {
  const project = await projectService.getProjectById(req?.params?.id?.[0], req.user._id.toString());
  sendSuccess(res, 200, 'Project retrieved', { project });
});

export const updateProject = catchAsync(async (req: AuthRequest, res: Response) => {
  // Update logic to be implemented, using repository directly or adding to service
  sendSuccess(res, 200, 'Project updated to be implemented');
});

export const deleteProject = catchAsync(async (req: AuthRequest, res: Response) => {
  console.log(`DELETE request for project ${req.params.id} by user ${req.user._id}`);
  await projectService.deleteProject(req.params.id?.[0], req.user._id.toString());
  sendSuccess(res, 200, 'Project deleted successfully');
});

export const inviteMember = catchAsync(async (req: AuthRequest, res: Response) => {
  const result = await projectService.inviteMembers(req.params.id?.[0], req.body.users);
  sendSuccess(res, 200, 'Members invited successfully', result);
});
