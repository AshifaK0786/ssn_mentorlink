import mongoose, { Schema } from 'mongoose';
const GPASchema = new Schema({
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    semester: { type: Number, required: true },
    gpa: { type: Number, required: true }
}, { timestamps: true });
GPASchema.index({ student: 1, semester: 1 }, { unique: true });
export const GPA = mongoose.models.GPA || mongoose.model('GPA', GPASchema);
