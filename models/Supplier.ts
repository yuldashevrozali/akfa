import mongoose, { Schema, Document } from 'mongoose'

export interface SupplierDocument extends Document {
  name: string
  phone: string
  email?: string
  address?: string
  notes?: string
}

const SupplierSchema = new Schema<SupplierDocument>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    address: { type: String, trim: true },
    notes: { type: String },
  },
  { timestamps: true }
)

export default mongoose.models.Supplier || mongoose.model<SupplierDocument>('Supplier', SupplierSchema)
