import mongoose, { Schema, Document, Types } from 'mongoose'

export interface INotification extends Document {
  user: Types.ObjectId // recipient
  title: string
  message: string
  read: boolean
}

const NotificationSchema = new Schema<INotification>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true })

export const Notification = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema)