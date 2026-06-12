import { Types } from 'mongoose'

export type UserRole = 'admin' | 'manager' | 'master' | 'warehouse_manager' | 'accountant'

export type OrderStatus =
  | 'new'
  | 'measured'
  | 'in_production'
  | 'painting'
  | 'ready'
  | 'delivered'
  | 'completed'
  | 'cancelled'

export type DeliveryStatus = 'pending' | 'in_transit' | 'delivered' | 'failed'

export type SaleType = 'ulgurji' | 'chakana'

export type PaymentMethod = 'cash' | 'card' | 'bank_transfer'

export type PaymentType = 'advance' | 'partial' | 'full'

export interface IUser {
  _id: Types.ObjectId
  name: string
  email: string
  password: string
  role: UserRole
  phone?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ICustomer {
  _id: Types.ObjectId
  name: string
  phone: string
  email?: string
  address?: string
  notes?: string
  totalOrders: number
  totalDebt: number
  createdAt: Date
  updatedAt: Date
}

export interface IOrder {
  _id: Types.ObjectId
  orderNumber: string
  customer: Types.ObjectId | ICustomer
  saleType: SaleType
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
  assignedMaster?: Types.ObjectId | IUser
  createdBy: Types.ObjectId | IUser
  createdAt: Date
  updatedAt: Date
}

export interface IPayment {
  _id: Types.ObjectId
  order: Types.ObjectId | IOrder
  customer: Types.ObjectId | ICustomer
  amount: number
  method: PaymentMethod
  type: PaymentType
  date: Date
  note?: string
  receivedBy: Types.ObjectId | IUser
  createdAt: Date
  updatedAt: Date
}

export interface IWarehouseItem {
  _id: Types.ObjectId
  name: string
  category: string
  unit: string
  quantity: number
  minimumStock: number
  purchasePrice: number
  supplier?: Types.ObjectId | ISupplier
  lastUpdated: Date
  createdAt: Date
  updatedAt: Date
}

export interface ISupplier {
  _id: Types.ObjectId
  name: string
  phone: string
  email?: string
  address?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface IEmployee {
  _id: Types.ObjectId
  user?: Types.ObjectId | IUser
  name: string
  position: string
  phone: string
  email?: string
  salary: number
  hireDate: Date
  isActive: boolean
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface IProductionTask {
  _id: Types.ObjectId
  order: Types.ObjectId | IOrder
  assignedTo: Types.ObjectId | IUser
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed'
  startDate?: Date
  completedDate?: Date
  createdAt: Date
  updatedAt: Date
}

export interface IExpense {
  _id: Types.ObjectId
  title: string
  amount: number
  category: string
  date: Date
  description?: string
  createdBy: Types.ObjectId | IUser
  createdAt: Date
  updatedAt: Date
}

export interface INotification {
  _id: Types.ObjectId
  user: Types.ObjectId | IUser
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  isRead: boolean
  link?: string
  createdAt: Date
  updatedAt: Date
}

export interface DashboardStats {
  totalOrders: number
  newOrders: number
  inProductionOrders: number
  readyOrders: number
  todayRevenue: number
  monthlyRevenue: number
  debtorCustomers: number
  lowStockItems: number
  overdueOrders: number
}
