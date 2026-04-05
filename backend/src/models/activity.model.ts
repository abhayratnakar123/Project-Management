import mongoose, { Schema, Document } from 'mongoose';

export interface IActivity extends Document {
  action: string;
  userId: mongoose.Types.ObjectId;
  entityId: mongoose.Types.ObjectId;
  entityType: 'Task' | 'Project' | 'Board';
  details?: Record<string, any>;
  createdAt: Date;
}

const ActivitySchema: Schema = new Schema(
  {
    action: {
      type: String,
      required: true,
      // e.g. "TASK_CREATED", "STATUS_CHANGED", "ASSIGNED_USER_CHANGED"
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    entityId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    entityType: {
      type: String,
      enum: ['Task', 'Project', 'Board'],
      required: true,
    },
    details: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const Activity = mongoose.model<IActivity>('Activity', ActivitySchema);
