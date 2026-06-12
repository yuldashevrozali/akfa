import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import Payment from '@/models/Payment'
import Customer from '@/models/Customer'
import WarehouseItem from '@/models/WarehouseItem'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET() {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    await connectToDatabase()

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    const [
      totalOrders,
      newOrders,
      inProductionOrders,
      readyOrders,
      todayPayments,
      monthPayments,
      debtorCustomers,
      lowStockItems,
      overdueOrders,
      recentOrders,
      ordersByStatus,
      monthlyRevenue,
    ] = await Promise.all([
      Order.countDocuments({ status: { $ne: 'cancelled' } }),
      Order.countDocuments({ status: 'new' }),
      Order.countDocuments({ status: { $in: ['in_production', 'painting'] } }),
      Order.countDocuments({ status: 'ready' }),
      Payment.aggregate([
        { $match: { date: { $gte: startOfDay } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Customer.countDocuments({ totalDebt: { $gt: 0 } }),
      WarehouseItem.countDocuments({ $expr: { $lte: ['$quantity', '$minimumStock'] } }),
      Order.countDocuments({
        status: { $nin: ['completed', 'cancelled', 'delivered'] },
        deadline: { $lt: now },
      }),
      Order.find({ status: { $ne: 'cancelled' } })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customer', 'name phone')
        .populate('createdBy', 'name')
        .lean(),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        {
          $match: {
            date: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
            },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ])

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalOrders,
          newOrders,
          inProductionOrders,
          readyOrders,
          todayRevenue: todayPayments[0]?.total ?? 0,
          monthlyRevenue: monthPayments[0]?.total ?? 0,
          debtorCustomers,
          lowStockItems,
          overdueOrders,
        },
        recentOrders,
        ordersByStatus,
        monthlyRevenue,
      },
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
