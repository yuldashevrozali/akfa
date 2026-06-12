import mongoose, { Schema, Document, Types } from 'mongoose'

export interface NotificationDocument extends Document {
  user: Types.ObjectId
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  isRead: boolean
  link?: string
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['info', 'warning', 'error', 'success'],
      default: 'info',
    },
    isRead: { type: Boolean, default: false },
    link: { type: String },
  },
  { timestamps: true }
)

NotificationSchema.index({ user: 1, isRead: 1, createdAt: -1 })

export default mongoose.models.Notification ||
  mongoose.model<NotificationDocument>('Notification', NotificationSchema)
