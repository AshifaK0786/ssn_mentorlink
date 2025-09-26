import mongoose, { Schema } from 'mongoose';
const DocumentSchema = new Schema({
    title: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    url: { type: String, required: true },
    type: { type: String }
}, { timestamps: true });
export const DocModel = mongoose.models.Document || mongoose.model('Document', DocumentSchema);
