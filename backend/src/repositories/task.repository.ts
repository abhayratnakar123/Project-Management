import { BaseRepository } from './base.repository';
import { TaskModel, ITask } from '../models/task.model';

class TaskRepository extends BaseRepository<ITask> {
  constructor() {
    super(TaskModel);
  }
}

export const taskRepository = new TaskRepository();
