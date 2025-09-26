import mongoose, { Schema } from 'mongoose';
const AttendanceSchema = new Schema({
    mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team' },
    date: { type: Date, default: Date.now },
    records: [{
            student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            present: { type: Boolean, default: false }
        }]
}, { timestamps: true });
export const AttendanceSession = mongoose.models.AttendanceSession || mongoose.model('AttendanceSession', AttendanceSchema);
