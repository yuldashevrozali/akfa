import mongoose, { Schema, Document, Types } from 'mongoose'

export interface WarehouseItemDocument extends Document {
  name: string
  category: string
  unit: string
  quantity: number
  minimumStock: number
  purchasePrice: number
  supplier?: Types.ObjectId
  lastUpdated: Date
}

const WarehouseItemSchema = new Schema<WarehouseItemDocument>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    unit: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    minimumStock: { type: Number, required: true, min: 0, default: 0 },
    purchasePrice: { type: Number, required: true, min: 0 },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier' },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

WarehouseItemSchema.index({ name: 'text', category: 'text' })

export default mongoose.models.WarehouseItem || mongoose.model<WarehouseItemDocument>('WarehouseItem', WarehouseItemSchema)
