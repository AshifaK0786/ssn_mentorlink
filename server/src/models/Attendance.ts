import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IAttendanceSession extends Document {
  mentor: Types.ObjectId
  team?: Types.ObjectId
  date: Date
  records: { student: Types.ObjectId; present: boolean }[]
}

const AttendanceSchema = new Schema<IAttendanceSession>({
  mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  team: { type: Schema.Types.ObjectId, ref: 'Team' },
  date: { type: Date, default: Date.now },
  records: [{
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    present: { type: Boolean, default: false }
  }]
}, { timestamps: true })

export const AttendanceSession = mongoose.models.AttendanceSession || mongoose.model<IAttendanceSession>('AttendanceSession', AttendanceSchema)