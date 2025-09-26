import mongoose, { Schema } from 'mongoose';
const PortfolioSchema = new Schema({
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    summary: { type: String },
    projects: [{ title: String, description: String, link: String }],
    skills: [String],
    gpa: Number
}, { timestamps: true });
export const Portfolio = mongoose.models.Portfolio || mongoose.model('Portfolio', PortfolioSchema);
