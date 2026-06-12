import mongoose, { Schema, Document, Types } from 'mongoose'

export interface EmployeeDocument extends Document {
  user?: Types.ObjectId
  name: string
  position: string
  phone: string
  email?: string
  salary: number
  hireDate: Date
  isActive: boolean
  notes?: string
}

const EmployeeSchema = new Schema<EmployeeDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    salary: { type: Number, required: true, min: 0 },
    hireDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    notes: { type: String },
  },
  { timestamps: true }
)

export default mongoose.models.Employee || mongoose.model<EmployeeDocument>('Employee', EmployeeSchema)
