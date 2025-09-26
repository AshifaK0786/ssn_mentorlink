import mongoose, { Schema } from 'mongoose';
const UserSchema = new Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'mentor', 'hod', 'mentee'], required: true },
    department: { type: String },
    mentorId: { type: String },
    phone: { type: String },
    designation: { type: String },
    expertise: { type: String },
    officeLocation: { type: String },
    employeeId: { type: String },
    rollNumber: { type: String },
    teamId: { type: String },
    year: { type: String },
    section: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
