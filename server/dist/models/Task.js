import mongoose, { Schema } from 'mongoose';
const TaskSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String },
    mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team' },
    assignees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    dueDate: { type: Date },
    status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' }
}, { timestamps: true });
export const Task = mongoose.models.Task || mongoose.model('Task', TaskSchema);
