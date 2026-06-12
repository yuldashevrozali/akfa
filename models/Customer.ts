import mongoose, { Schema, Document } from 'mongoose'

export interface CustomerDocument extends Document {
  name: string
  phone: string
  email?: string
  address?: string
  notes?: string
  totalOrders: number
  totalDebt: number
}

const CustomerSchema = new Schema<CustomerDocument>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    address: { type: String, trim: true },
    notes: { type: String },
    totalOrders: { type: Number, default: 0 },
    totalDebt: { type: Number, default: 0 },
  },
  { timestamps: true }
)

CustomerSchema.index({ name: 'text', phone: 'text' })

export default mongoose.models.Customer || mongoose.model<CustomerDocument>('Customer', CustomerSchema)
