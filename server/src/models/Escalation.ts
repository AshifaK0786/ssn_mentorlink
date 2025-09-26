import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IEscalation extends Document {
  raisedBy: Types.ObjectId // student or mentor
  to: Types.ObjectId // hod
  title: string
  description: string
  status: 'open' | 'in-progress' | 'resolved'
}

const EscalationSchema = new Schema<IEscalation>({
  raisedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' }
}, { timestamps: true })

export const Escalation = mongoose.models.Escalation || mongoose.model<IEscalation>('Escalation', EscalationSchema)