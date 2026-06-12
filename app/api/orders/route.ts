import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import Customer from '@/models/Customer'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    await connectToDatabase()

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const limit = parseInt(searchParams.get('limit') ?? '20')
    const status = searchParams.get('status')
    const saleType = searchParams.get('saleType')
    const search = searchParams.get('search') ?? ''

    const filter: Record<string, unknown> = {}
    if (status) filter.status = status
    if (saleType) filter.saleType = saleType
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { doorType: { $regex: search, $options: 'i' } },
      ]
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('customer', 'name phone')
        .populate('assignedMaster', 'name')
        .populate('createdBy', 'name')
        .lean(),
      Order.countDocuments(filter),
    ])

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Orders GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager'])
    if (authError) return authError

    await connectToDatabase()
    const body = await req.json()

    const totalPrice = body.price * body.quantity
    const remainingDebt = totalPrice - (body.advancePayment ?? 0)

    const order = await Order.create({
      ...body,
      totalPrice,
      remainingDebt,
      createdBy: session!.user.id,
    })

    if (body.customer) {
      await Customer.findByIdAndUpdate(body.customer, {
        $inc: { totalOrders: 1, totalDebt: remainingDebt },
      })
    }

    const populated = await Order.findById(order._id)
      .populate('customer', 'name phone')
      .populate('createdBy', 'name')
      .lean()

    return NextResponse.json({ success: true, data: populated }, { status: 201 })
  } catch (error) {
    console.error('Orders POST error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
