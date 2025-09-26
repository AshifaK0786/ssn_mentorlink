import mongoose, { Schema } from 'mongoose';
const NotificationSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false }
}, { timestamps: true });
export const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
