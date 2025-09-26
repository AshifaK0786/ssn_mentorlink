import mongoose, { Schema, Types, Document as MongooseDocument } from 'mongoose'

export interface IDocument extends MongooseDocument {
  title: string
  owner: Types.ObjectId // HOD or mentor
  url: string
  type?: string
}

const DocumentSchema = new Schema<IDocument>({
  title: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  url: { type: String, required: true },
  type: { type: String }
}, { timestamps: true })

export const DocModel = mongoose.models.Document || mongoose.model<IDocument>('Document', DocumentSchema)