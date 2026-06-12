import mongoose, { Schema, Document, Types } from 'mongoose'
import type { OrderStatus, DeliveryStatus } from '@/types'

export interface OrderDocument extends Document {
  orderNumber: string
  customer: Types.ObjectId
  saleType: 'ulgurji' | 'chakana'
  doorType: string
  width: number
  height: number
  material: string
  color: string
  quantity: number
  price: number
  totalPrice: number
  advancePayment: number
  remainingDebt: number
  status: OrderStatus
  deliveryStatus: DeliveryStatus
  deadline: Date
  notes?: string
  images: string[]
  measurementFile?: string
  assignedMaster?: Types.ObjectId
  createdBy: Types.ObjectId
}

const OrderSchema = new Schema<OrderDocument>(
  {
    orderNumber: { type: String, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer', required: false },
    saleType: { type: String, enum: ['ulgurji', 'chakana'], default: 'chakana' },
    doorType: { type: String, required: true, trim: true },
    width: { type: Number, required: true, min: 0 },
    height: { type: Number, required: true, min: 0 },
    material: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    advancePayment: { type: Number, default: 0 },
    remainingDebt: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['new', 'measured', 'in_production', 'painting', 'ready', 'delivered', 'completed', 'cancelled'],
      default: 'new',
    },
    deliveryStatus: {
      type: String,
      enum: ['pending', 'in_transit', 'delivered', 'failed'],
      default: 'pending',
    },
    deadline: { type: Date, required: true },
    notes: { type: String },
    images: [{ type: String }],
    measurementFile: { type: String },
    assignedMaster: { type: Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

OrderSchema.pre('save', async function () {
  if (!this.orderNumber) {
    const count = await mongoose.models.Order?.countDocuments() ?? 0
    this.orderNumber = `ORD-${String(count + 1).padStart(4, '0')}`
  }
  this.remainingDebt = this.totalPrice - this.advancePayment
})

OrderSchema.index({ status: 1, deadline: 1, customer: 1 })

export default mongoose.models.Order || mongoose.model<OrderDocument>('Order', OrderSchema)
