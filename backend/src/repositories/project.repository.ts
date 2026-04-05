import { BaseRepository } from './base.repository';
import { Project, IProject } from '../models/project.model';

class ProjectRepository extends BaseRepository<IProject> {
  constructor() {
    super(Project);
  }

  async findWithDetails(filter: any) {
    return this.model.find(filter).populate('owner', 'name email').populate('members', 'name email').lean().exec();
  }

  async findByIdWithDetails(id: string) {
    return this.model.findById(id).populate('owner', 'name email').populate('members', 'name email').lean().exec();
  }
}

export const projectRepository = new ProjectRepository();
