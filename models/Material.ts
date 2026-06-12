import mongoose, { Schema, Document } from 'mongoose'

export interface MaterialDocument extends Document {
  name: string
  type: string
  unit: string
  pricePerUnit: number
  description?: string
  isActive: boolean
}

const MaterialSchema = new Schema<MaterialDocument>(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    pricePerUnit: { type: Number, required: true, min: 0 },
    description: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.models.Material || mongoose.model<MaterialDocument>('Material', MaterialSchema)
