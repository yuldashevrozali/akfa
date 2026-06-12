import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ProductionTaskDocument extends Document {
  order: Types.ObjectId
  assignedTo: Types.ObjectId
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed'
  startDate?: Date
  completedDate?: Date
}

const ProductionTaskSchema = new Schema<ProductionTaskDocument>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
    },
    startDate: { type: Date },
    completedDate: { type: Date },
  },
  { timestamps: true }
)

export default mongoose.models.ProductionTask ||
  mongoose.model<ProductionTaskDocument>('ProductionTask', ProductionTaskSchema)
