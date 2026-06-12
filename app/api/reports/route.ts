import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import Payment from '@/models/Payment'
import Customer from '@/models/Customer'
import Expense from '@/models/Expense'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'accountant'])
    if (authError) return authError

    await connectToDatabase()

    const { searchParams } = new URL(req.url)
    const from = searchParams.get('from')
      ? new Date(searchParams.get('from')!)
      : new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    const to = searchParams.get('to') ? new Date(searchParams.get('to')!) : new Date()

    const [
      totalRevenue,
      totalExpenses,
      orderStats,
      topCustomers,
      paymentMethods,
      dailyRevenue,
    ] = await Promise.all([
      Payment.aggregate([
        { $match: { date: { $gte: from, $lte: to } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $match: { date: { $gte: from, $lte: to } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: from, $lte: to } } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalValue: { $sum: '$totalPrice' },
          },
        },
      ]),
      Customer.find({ totalDebt: { $gt: 0 } })
        .sort({ totalDebt: -1 })
        .limit(10)
        .select('name phone totalDebt totalOrders')
        .lean(),
      Payment.aggregate([
        { $match: { date: { $gte: from, $lte: to } } },
        { $group: { _id: '$method', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Payment.aggregate([
        { $match: { date: { $gte: from, $lte: to } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ])

    const revenue = totalRevenue[0]?.total ?? 0
    const expenses = totalExpenses[0]?.total ?? 0

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          revenue,
          expenses,
          profit: revenue - expenses,
        },
        orderStats,
        topCustomers,
        paymentMethods,
        dailyRevenue,
      },
    })
  } catch (error) {
    console.error('Reports GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
