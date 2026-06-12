import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/models/User'
import Customer from '@/models/Customer'
import Order from '@/models/Order'
import Payment from '@/models/Payment'
import WarehouseItem from '@/models/WarehouseItem'
import Supplier from '@/models/Supplier'
import Employee from '@/models/Employee'

async function runSeed() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Production muhitda seed ruxsat etilmaydi' }, { status: 403 })
  }

  try {
    await connectToDatabase()

    await Promise.all([
      User.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      Payment.deleteMany({}),
      WarehouseItem.deleteMany({}),
      Supplier.deleteMany({}),
      Employee.deleteMany({}),
    ])

    const users = await User.create([
      { name: 'Admin Adminov', email: 'admin@akfa.uz', password: 'admin123', role: 'admin', phone: '+998901234567' },
      { name: 'Menejer Menjerov', email: 'manager@akfa.uz', password: 'manager123', role: 'manager', phone: '+998901234568' },
      { name: 'Usta Usmonov', email: 'master@akfa.uz', password: 'master123', role: 'master', phone: '+998901234569' },
      { name: 'Ombor Omborov', email: 'warehouse@akfa.uz', password: 'warehouse123', role: 'warehouse_manager', phone: '+998901234570' },
      { name: 'Hisob Hisobov', email: 'accountant@akfa.uz', password: 'accountant123', role: 'accountant', phone: '+998901234571' },
    ])

    const customers = await Customer.create([
      { name: 'Karimov Akbar', phone: '+998901112233', email: 'akbar@gmail.com', address: 'Toshkent, Yunusobod' },
      { name: 'Rahimova Malika', phone: '+998902223344', address: 'Toshkent, Mirzo Ulugbek' },
      { name: 'Xasanov Jamshid', phone: '+998903334455', email: 'jamshid@mail.ru', address: 'Samarqand' },
      { name: 'Toshmatov Sardor', phone: '+998904445566', address: 'Namangan' },
      { name: 'Yusupova Nilufar', phone: '+998905556677', address: 'Toshkent, Chilonzor' },
    ])

    const admin = users[0]
    const master = users[2]
    const now = new Date()

    const orders = await Order.insertMany([
      {
        orderNumber: 'ORD-0001',
        customer: customers[0]._id,
        doorType: 'MDF Eshik',
        width: 90,
        height: 200,
        material: 'MDF',
        color: 'Oq',
        quantity: 2,
        price: 1500000,
        totalPrice: 3000000,
        advancePayment: 1000000,
        remainingDebt: 2000000,
        status: 'in_production',
        deliveryStatus: 'pending',
        deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        assignedMaster: master._id,
        createdBy: admin._id,
        notes: 'Mijoz tez yetkazib berishni so\'radi',
        images: [],
      },
      {
        orderNumber: 'ORD-0002',
        customer: customers[1]._id,
        doorType: 'Metall Eshik',
        width: 100,
        height: 210,
        material: 'Metall',
        color: 'Qora',
        quantity: 1,
        price: 2500000,
        totalPrice: 2500000,
        advancePayment: 2500000,
        remainingDebt: 0,
        status: 'ready',
        deliveryStatus: 'pending',
        deadline: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        assignedMaster: master._id,
        createdBy: admin._id,
        images: [],
      },
      {
        orderNumber: 'ORD-0003',
        customer: customers[2]._id,
        doorType: 'Shpon Eshik',
        width: 80,
        height: 200,
        material: 'Shpon',
        color: 'Yog\'och (Tik)',
        quantity: 3,
        price: 1200000,
        totalPrice: 3600000,
        advancePayment: 1500000,
        remainingDebt: 2100000,
        status: 'new',
        deliveryStatus: 'pending',
        deadline: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
        images: [],
      },
      {
        orderNumber: 'ORD-0004',
        customer: customers[3]._id,
        doorType: 'PVC Eshik',
        width: 90,
        height: 200,
        material: 'PVC',
        color: 'Kremov',
        quantity: 4,
        price: 900000,
        totalPrice: 3600000,
        advancePayment: 0,
        remainingDebt: 3600000,
        status: 'measured',
        deliveryStatus: 'pending',
        deadline: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        createdBy: admin._id,
        images: [],
      },
      {
        orderNumber: 'ORD-0005',
        customer: customers[4]._id,
        doorType: 'MDF Eshik',
        width: 90,
        height: 200,
        material: 'MDF',
        color: 'Kulrang',
        quantity: 1,
        price: 1500000,
        totalPrice: 1500000,
        advancePayment: 1500000,
        remainingDebt: 0,
        status: 'completed',
        deliveryStatus: 'delivered',
        deadline: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        assignedMaster: master._id,
        createdBy: admin._id,
        images: [],
      },
    ])

    await Customer.findByIdAndUpdate(customers[0]._id, { totalOrders: 1, totalDebt: 2000000 })
    await Customer.findByIdAndUpdate(customers[1]._id, { totalOrders: 1, totalDebt: 0 })
    await Customer.findByIdAndUpdate(customers[2]._id, { totalOrders: 1, totalDebt: 2100000 })
    await Customer.findByIdAndUpdate(customers[3]._id, { totalOrders: 1, totalDebt: 3600000 })
    await Customer.findByIdAndUpdate(customers[4]._id, { totalOrders: 1, totalDebt: 0 })

    const accountant = users[4]
    await Payment.create([
      {
        order: orders[0]._id,
        customer: customers[0]._id,
        amount: 1000000,
        method: 'cash',
        type: 'advance',
        date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        receivedBy: accountant._id,
        note: 'Naqd pul olindi',
      },
      {
        order: orders[1]._id,
        customer: customers[1]._id,
        amount: 2500000,
        method: 'card',
        type: 'full',
        date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        receivedBy: accountant._id,
      },
      {
        order: orders[2]._id,
        customer: customers[2]._id,
        amount: 1500000,
        method: 'bank_transfer',
        type: 'advance',
        date: new Date(),
        receivedBy: accountant._id,
      },
      {
        order: orders[4]._id,
        customer: customers[4]._id,
        amount: 1500000,
        method: 'cash',
        type: 'full',
        date: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000),
        receivedBy: accountant._id,
      },
    ])

    const supplier = await Supplier.create({
      name: 'Eshik Material Savdosi',
      phone: '+998712345678',
      email: 'supplier@akfa.uz',
      address: 'Toshkent, Sergeli',
    })

    await WarehouseItem.create([
      { name: 'MDF Panel 8mm', category: 'Panel', unit: 'dona', quantity: 150, minimumStock: 20, purchasePrice: 85000, supplier: supplier._id },
      { name: 'MDF Panel 16mm', category: 'Panel', unit: 'dona', quantity: 80, minimumStock: 15, purchasePrice: 120000, supplier: supplier._id },
      { name: 'Metall list 2mm', category: 'Metall', unit: 'm2', quantity: 200, minimumStock: 30, purchasePrice: 95000, supplier: supplier._id },
      { name: 'Shpon yog\'och Tik', category: 'Shpon', unit: 'm2', quantity: 5, minimumStock: 20, purchasePrice: 180000, supplier: supplier._id },
      { name: 'Oq bo\'yoq (PU)', category: 'Bo\'yoq', unit: 'litr', quantity: 45, minimumStock: 10, purchasePrice: 35000, supplier: supplier._id },
      { name: 'Qora bo\'yoq (PU)', category: 'Bo\'yoq', unit: 'litr', quantity: 8, minimumStock: 10, purchasePrice: 35000, supplier: supplier._id },
      { name: 'Qulf (CHernaya)', category: 'Armatura', unit: 'dona', quantity: 120, minimumStock: 25, purchasePrice: 45000, supplier: supplier._id },
      { name: 'Petlya 100mm', category: 'Armatura', unit: 'juft', quantity: 300, minimumStock: 50, purchasePrice: 12000, supplier: supplier._id },
      { name: 'PVC plyonka Kremov', category: 'PVC', unit: 'metr', quantity: 200, minimumStock: 30, purchasePrice: 22000, supplier: supplier._id },
      { name: 'Yopishqoq Moment', category: 'Yopishqoq', unit: 'kg', quantity: 3, minimumStock: 5, purchasePrice: 28000, supplier: supplier._id },
    ])

    await Employee.create([
      { name: 'Usmonov Bobur', position: 'Bosh usta', phone: '+998911234567', salary: 5000000, hireDate: new Date('2020-01-15') },
      { name: 'Qodirov Sherzod', position: 'Usta', phone: '+998912345678', salary: 3500000, hireDate: new Date('2021-03-10') },
      { name: 'Tursunov Jasur', position: 'Bo\'yoqchi', phone: '+998913456789', salary: 3000000, hireDate: new Date('2022-06-01') },
      { name: 'Nazarov Alisher', position: 'Yig\'uvchi', phone: '+998914567890', salary: 2500000, hireDate: new Date('2023-01-20') },
    ])

    return NextResponse.json({
      success: true,
      message: 'Seed data muvaffaqiyatli yuklandi',
      data: {
        users: users.length,
        customers: customers.length,
        orders: orders.length,
        warehouseItems: 10,
      },
    })
  } catch (error) {
    console.error('Seed error:', error)
    return NextResponse.json({ success: false, error: 'Seed xatosi: ' + String(error) }, { status: 500 })
  }
}

export async function POST() {
  return runSeed()
}

export async function GET() {
  return runSeed()
}
