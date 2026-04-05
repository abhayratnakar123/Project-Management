import mongoose from 'mongoose';
import { projectRepository } from '../repositories/project.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import { Activity } from '../models/activity.model';
import { Board } from '../models/board.model';
import { TaskModel } from '../models/task.model';

class ProjectService {
  async createProject(userId: string, data: any) {
    console.log(data);
    let memberIds: mongoose.Types.ObjectId[] = [];

    if (Array.isArray(data.members) && data.members.length > 0) {
      memberIds = data.members
        .filter((id: string) => id !== userId)
        .map((id: string) => new mongoose.Types.ObjectId(id));
    }

    const project = await projectRepository.create({
      ...data,
      owner: userId,
      members: memberIds,
    });

    await Activity.create({
      action: 'PROJECT_CREATED',
      userId,
      entityId: project._id,
      entityType: 'Project',
      details: { projectName: project.name },
    });

    return project;
  }

  async getAllProjects(userId: string) {
    // Return projects where user is owner or in members array
    return projectRepository.findWithDetails({
      $or: [{ owner: userId }, { members: userId }],
    });
  }

  async getProjectById(projectId: string, userId: string) {
    const project = await projectRepository.findByIdWithDetails(projectId);
    if (!project) throw new AppError('Project not found', 404);

    const ownerId = (project.owner as any)._id ? (project.owner as any)._id.toString() : project.owner.toString();

    const isMember =
      ownerId === userId ||
      project.members.some((m: any) => {
        const mId = m._id ? m._id.toString() : m.toString();
        return mId === userId;
      });

    if (!isMember) throw new AppError('Forbidden', 403);

    return project;
  }

  async inviteMember(projectId: string, email: string) {
    const project = await projectRepository.findById(projectId, false);
    if (!project) throw new AppError('Project not found', 404);

    const userToInvite = await userRepository.findByEmail(email);
    if (!userToInvite) throw new AppError('User not found', 404);

    if (
      project.owner.toString() === userToInvite._id.toString() ||
      project.members.includes(userToInvite._id as any)
    ) {
      throw new AppError('User is already a member', 400);
    }

    project.members.push(userToInvite._id as any);
    await (project as any).save();

    await Activity.create({
      action: 'MEMBER_INVITED',
      userId: project.owner, // assuming owner invites
      entityId: project._id,
      entityType: 'Project',
      details: { invitedUserId: userToInvite._id, invitedEmail: email },
    });

    return project;
  }

  async inviteMembers(projectId: string, emails: string[]) {
    const project = await projectRepository.findById(projectId, false);
    if (!project) throw new AppError('Project not found', 404);

    const invitedUsers = [];
    const failedInvitations = [];

    for (const email of emails) {
      try {
        const userToInvite = await userRepository.findByEmail(email);
        if (!userToInvite) {
          failedInvitations.push({ email, reason: 'User not found' });
          continue;
        }

        if (
          project.owner.toString() === userToInvite._id.toString() ||
          project.members.includes(userToInvite._id as any)
        ) {
          failedInvitations.push({ email, reason: 'User is already a member' });
          continue;
        }

        project.members.push(userToInvite._id as any);
        invitedUsers.push(userToInvite);

        await Activity.create({
          action: 'MEMBER_INVITED',
          userId: project.owner,
          entityId: project._id,
          entityType: 'Project',
          details: { invitedUserId: userToInvite._id, invitedEmail: email },
        });
      } catch (error) {
        failedInvitations.push({ email, reason: 'Invitation failed' });
      }
    }

    await (project as any).save();

    return {
      project,
      invitedUsers,
      failedInvitations,
      summary: {
        total: emails.length,
        successful: invitedUsers.length,
        failed: failedInvitations.length
      }
    };
  }

  async deleteProject(projectId: string, userId: string) {
    console.log(`Attempting to delete project ${projectId} by user ${userId}`);

    const project = await projectRepository.findById(projectId);
    if (!project) {
      console.log(`Project ${projectId} not found`);
      throw new AppError('Project not found', 404);
    }

    // Check if user is the owner (only owners can delete projects)
    if (project.owner.toString() !== userId) {
      console.log(`User ${userId} is not the owner of project ${projectId}. Owner: ${project.owner}`);
      throw new AppError('Only project owners can delete projects', 403);
    }

    console.log(`User ${userId} confirmed as owner of project ${projectId}. Proceeding with deletion...`);

    // Delete all boards in this project
    const boards = await Board.find({ projectId });
    const boardIds = boards.map(board => board._id);
    console.log(`Found ${boards.length} boards to delete: ${boardIds}`);

    // Delete all tasks in all boards
    const taskDeleteResult = await TaskModel.deleteMany({ boardId: { $in: boardIds } });
    console.log(`Deleted ${taskDeleteResult.deletedCount} tasks`);

    // Delete all boards
    const boardDeleteResult = await Board.deleteMany({ projectId });
    console.log(`Deleted ${boardDeleteResult.deletedCount} boards`);

    // Delete all activities related to this project
    const activityDeleteResult = await Activity.deleteMany({ entityId: projectId, entityType: 'Project' });
    console.log(`Deleted ${activityDeleteResult.deletedCount} activities`);

    // Delete the project
    await projectRepository.deleteById(projectId);
    console.log(`Successfully deleted project ${projectId}`);

    return true;
  }
}

export const projectService = new ProjectService();
