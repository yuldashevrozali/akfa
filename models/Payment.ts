import mongoose, { Schema, Document, Types } from 'mongoose'
import type { PaymentMethod, PaymentType } from '@/types'

export interface PaymentDocument extends Document {
  order: Types.ObjectId
  customer: Types.ObjectId
  amount: number
  method: PaymentMethod
  type: PaymentType
  date: Date
  note?: string
  receivedBy: Types.ObjectId
}

const PaymentSchema = new Schema<PaymentDocument>(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    amount: { type: Number, required: true, min: 0 },
    method: {
      type: String,
      enum: ['cash', 'card', 'bank_transfer'],
      required: true,
    },
    type: {
      type: String,
      enum: ['advance', 'partial', 'full'],
      required: true,
    },
    date: { type: Date, default: Date.now },
    note: { type: String },
    receivedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

PaymentSchema.index({ order: 1, customer: 1, date: -1 })

export default mongoose.models.Payment || mongoose.model<PaymentDocument>('Payment', PaymentSchema)
