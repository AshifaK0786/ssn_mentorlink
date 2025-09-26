import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IGPA extends Document {
  student: Types.ObjectId
  semester: number
  gpa: number
}

const GPASchema = new Schema<IGPA>({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  semester: { type: Number, required: true },
  gpa: { type: Number, required: true }
}, { timestamps: true })

GPASchema.index({ student: 1, semester: 1 }, { unique: true })

export const GPA = mongoose.models.GPA || mongoose.model<IGPA>('GPA', GPASchema)