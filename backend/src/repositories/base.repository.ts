import mongoose, { Model, Document } from 'mongoose';

export class BaseRepository<T extends Document> {
  protected model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }

  async create(data: Partial<T>): Promise<T> {
    const created = await this.model.create(data);
    return created;
  }

  async findById(id: string, useLean = true): Promise<T | null> {
    const query = this.model.findById(id);
    if (useLean) {
      return query.lean().exec() as unknown as Promise<T | null>;
    }
    return query.exec();
  }

  async findOne(filter: any, useLean = true): Promise<T | null> {
    const query = this.model.findOne(filter);
    if (useLean) {
      return query.lean().exec() as unknown as Promise<T | null>;
    }
    return query.exec();
  }

  async find(filter: any, options?: { 
    skip?: number; 
    limit?: number; 
    sort?: any; 
    populate?: Array<{ path: string; select?: string }> 
  }, useLean = true): Promise<T[]> {
    let query = this.model.find(filter);
    
    if (options?.sort) {
      query = query.sort(options.sort);
    }
    if (options?.skip !== undefined) {
      query = query.skip(options.skip);
    }
    if (options?.limit !== undefined) {
      query = query.limit(options.limit);
    }
    if (options?.populate) {
      options.populate.forEach(populateOption => {
        query = query.populate(populateOption);
      });
    }

    if (useLean) {
      return query.lean().exec() as unknown as Promise<T[]>;
    }
    return query.exec();
  }

  async updateById(id: string, data: mongoose.UpdateQuery<T>): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
  }

  async deleteById(id: string): Promise<T | null> {
    return this.model.findByIdAndDelete(id).exec();
  }

  async countDocuments(filter: any): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }
}
