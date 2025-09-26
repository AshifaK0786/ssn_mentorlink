import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ITask extends Document {
  title: string
  description?: string
  mentor: Types.ObjectId // User (mentor)
  team?: Types.ObjectId // Team
  assignees: Types.ObjectId[] // Users (students)
  dueDate?: Date
  status: 'todo' | 'in-progress' | 'done'
  createdAt: Date
  updatedAt: Date
}

const TaskSchema = new Schema<ITask>({
  title: { type: String, required: true },
  description: { type: String },
  mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
  assignees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  dueDate: { type: Date },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' }
}, { timestamps: true })

export const Task = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema)