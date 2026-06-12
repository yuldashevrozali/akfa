import mongoose, { Schema, Document } from 'mongoose'

export interface ProductDocument extends Document {
  name: string
  doorType: string
  description?: string
  basePrice: number
  materials: string[]
  availableColors: string[]
  standardWidth: number
  standardHeight: number
  isActive: boolean
  imageUrl?: string
}

const ProductSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    doorType: { type: String, required: true, trim: true },
    description: { type: String },
    basePrice: { type: Number, required: true, min: 0 },
    materials: [{ type: String }],
    availableColors: [{ type: String }],
    standardWidth: { type: Number, required: true },
    standardHeight: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    imageUrl: { type: String },
  },
  { timestamps: true }
)

export default mongoose.models.Product || mongoose.model<ProductDocument>('Product', ProductSchema)
