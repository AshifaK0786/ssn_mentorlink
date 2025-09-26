import mongoose, { Schema, Document } from 'mongoose'

export type Role = 'student' | 'mentor' | 'hod' | 'mentee'

export interface IUser extends Document {
  fullName: string
  email: string
  passwordHash: string
  role: Role
  department?: string
  mentorId?: string // mentor's human-readable code; students may store their mentor's code here too
  phone?: string
  designation?: string
  expertise?: string
  officeLocation?: string
  employeeId?: string
  rollNumber?: string
  teamId?: string
  year?: string
  section?: string
  status: 'active' | 'inactive'
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>({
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
}, { timestamps: true })

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)