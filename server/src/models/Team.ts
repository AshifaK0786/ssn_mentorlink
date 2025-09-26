import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ITeam extends Document {
  name: string
  mentor: Types.ObjectId // User (mentor)
  members: Types.ObjectId[] // Users (students)
  createdAt: Date
  updatedAt: Date
}

const TeamSchema = new Schema<ITeam>({
  name: { type: String, required: true },
  mentor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true })

export const Team = mongoose.models.Team || mongoose.model<ITeam>('Team', TeamSchema)