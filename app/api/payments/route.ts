import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Payment from '@/models/Payment'
import Order from '@/models/Order'
import Customer from '@/models/Customer'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'accountant'])
    if (authError) return authError

    await connectToDatabase()

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const limit = parseInt(searchParams.get('limit') ?? '20')
    const orderId = searchParams.get('orderId')

    const filter: Record<string, unknown> = {}
    if (orderId) filter.order = orderId

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('customer', 'name phone')
        .populate('order', 'orderNumber totalPrice')
        .populate('receivedBy', 'name')
        .lean(),
      Payment.countDocuments(filter),
    ])

    return NextResponse.json({
      success: true,
      data: payments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Payments GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'accountant'])
    if (authError) return authError

    await connectToDatabase()
    const body = await req.json()

    const payment = await Payment.create({
      ...body,
      receivedBy: session!.user.id,
    })

    const order = await Order.findById(body.order)
    if (order) {
      const newAdvance = order.advancePayment + body.amount
      const newDebt = order.totalPrice - newAdvance
      await Order.findByIdAndUpdate(body.order, {
        advancePayment: newAdvance,
        remainingDebt: Math.max(0, newDebt),
        ...(newDebt <= 0 && order.status !== 'completed' ? {} : {}),
      })
      await Customer.findByIdAndUpdate(body.customer, {
        $inc: { totalDebt: -body.amount },
      })
    }

    const populated = await Payment.findById(payment._id)
      .populate('customer', 'name phone')
      .populate('order', 'orderNumber totalPrice')
      .populate('receivedBy', 'name')
      .lean()

    return NextResponse.json({ success: true, data: populated }, { status: 201 })
  } catch (error) {
    console.error('Payments POST error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
