import { BaseRepository } from './base.repository';
import { User, IUser } from '../models/user.model';

class UserRepository extends BaseRepository<IUser> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string, selectPassword = false): Promise<IUser | null> {
    const query = this.model.findOne({ email });
    if (selectPassword) {
      query.select('+password');
    }
    return query.exec();
  }
}

export const userRepository = new UserRepository();
