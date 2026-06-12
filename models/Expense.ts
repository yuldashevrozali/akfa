import mongoose, { Schema, Document, Types } from 'mongoose'

export interface ExpenseDocument extends Document {
  title: string
  amount: number
  category: string
  date: Date
  description?: string
  createdBy: Types.ObjectId
}

const ExpenseSchema = new Schema<ExpenseDocument>(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    date: { type: Date, required: true, default: Date.now },
    description: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

export default mongoose.models.Expense || mongoose.model<ExpenseDocument>('Expense', ExpenseSchema)
