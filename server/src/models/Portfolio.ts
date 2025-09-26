import mongoose, { Schema, Document, Types } from 'mongoose'

export interface IPortfolio extends Document {
  student: Types.ObjectId
  summary?: string
  projects?: { title: string; description?: string; link?: string }[]
  skills?: string[]
  gpa?: number
}

const PortfolioSchema = new Schema<IPortfolio>({
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  summary: { type: String },
  projects: [{ title: String, description: String, link: String }],
  skills: [String],
  gpa: Number
}, { timestamps: true })

export const Portfolio = mongoose.models.Portfolio || mongoose.model<IPortfolio>('Portfolio', PortfolioSchema)