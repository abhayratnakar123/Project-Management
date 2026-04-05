import { taskRepository } from '../repositories/task.repository';
import { AppError } from '../utils/AppError';
import { Activity } from '../models/activity.model';

class TaskService {
  async createTask(userId: string, data: any) {
    const task = await taskRepository.create(data);

    await Activity.create({
      action: 'TASK_CREATED',
      userId,
      entityId: task._id,
      entityType: 'Task',
      details: { title: task.title },
    });

    return task;
  }

  async getTasks(query: any) {
    const filter: any = {};
    
    // Board filtering (required)
    if (query.boardId) {
      filter.boardId = query.boardId;
    }
    
    // Status filtering
    if (query.status) {
      filter.status = query.status;
    }
    
    // Priority filtering
    if (query.priority) {
      filter.priority = query.priority;
    }
    
    // Assignee filtering (support "unassigned" special case)
    if (query.assignee) {
      if (query.assignee === 'unassigned') {
        filter.assignee = { $exists: false };
      } else if (query.assignee === 'all') {
        // Don't filter by assignee - show all
      } else {
        filter.assignee = query.assignee;
      }
    }
    
    // Search functionality (search in title and description)
    if (query.search && query.search.trim()) {
      const searchTerm = query.search.trim();
      filter.$or = [
        { title: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
      ];
    }
    
    // Due date filtering
    if (query.dueDateFrom || query.dueDateTo) {
      filter.dueDate = {};
      if (query.dueDateFrom) {
        filter.dueDate.$gte = new Date(query.dueDateFrom);
      }
      if (query.dueDateTo) {
        filter.dueDate.$lte = new Date(query.dueDateTo);
      }
    }
    
    // Pagination with defaults
    const page = Math.max(1, parseInt(query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20)); // Max 100 items per page
    const skip = (page - 1) * limit;
    
    // Sorting options
    let sort: any = { createdAt: -1 }; // Default: newest first
    
    if (query.sortBy) {
      switch (query.sortBy) {
        case 'title':
          sort = { title: query.sortOrder === 'asc' ? 1 : -1 };
          break;
        case 'priority':
          sort = { priority: query.sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
          break;
        case 'status':
          sort = { status: query.sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
          break;
        case 'dueDate':
          sort = { dueDate: query.sortOrder === 'asc' ? 1 : -1, createdAt: -1 };
          break;
        case 'createdAt':
        default:
          sort = { createdAt: query.sortOrder === 'asc' ? 1 : -1 };
          break;
      }
    }
    
    console.log('Task filter:', JSON.stringify(filter, null, 2));
    console.log('Pagination:', { page, limit, skip });
    console.log('Sort:', sort);
    
    // Execute query with pagination
    const tasks = await taskRepository.find(filter, { 
      skip, 
      limit, 
      sort,
      populate: [
        { path: 'assignee', select: 'name email' }
      ]
    });
    const total = await taskRepository.countDocuments(filter);
    
    // Calculate pagination info
    const pages = Math.ceil(total / limit);
    const hasNextPage = page < pages;
    const hasPrevPage = page > 1;
    
    return {
      tasks,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasNextPage,
        hasPrevPage,
        count: tasks.length,
      },
      filters: {
        boardId: query.boardId,
        status: query.status,
        priority: query.priority,
        assignee: query.assignee,
        search: query.search,
        dueDateFrom: query.dueDateFrom,
        dueDateTo: query.dueDateTo,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder || 'desc',
      },
    };
  }

  async updateTask(taskId: string, userId: string, data: any) {
    const oldTask = await taskRepository.findById(taskId);
    if (!oldTask) throw new AppError('Task not found', 404);

    const updatedTask = await taskRepository.updateById(taskId, data);

    // Track status changes
    if (data.status && data.status !== oldTask.status) {
      await Activity.create({
        action: 'STATUS_CHANGED',
        userId,
        entityId: taskId as any,
        entityType: 'Task',
        details: { oldStatus: oldTask.status, newStatus: data.status },
      });
    }

    if (data.assignee && data.assignee !== oldTask.assignee?.toString()) {
      await Activity.create({
        action: 'ASSIGNED_USER_CHANGED',
        userId,
        entityId: taskId,
        entityType: 'Task',
        details: { oldUser: oldTask.assignee, newUser: data.assignee },
      });
    }

    return updatedTask;
  }

  async deleteTask(taskId: string) {
    const task = await taskRepository.deleteById(taskId);
    if (!task) throw new AppError('Task not found', 404);
    return task;
  }
}

export const taskService = new TaskService();
