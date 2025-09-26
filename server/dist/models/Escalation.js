import mongoose, { Schema } from 'mongoose';
const EscalationSchema = new Schema({
    raisedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' }
}, { timestamps: true });
export const Escalation = mongoose.models.Escalation || mongoose.model('Escalation', EscalationSchema);
