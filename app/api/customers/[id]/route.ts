import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Customer from '@/models/Customer'
import Order from '@/models/Order'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params

    const [customer, orders] = await Promise.all([
      Customer.findById(id).lean(),
      Order.find({ customer: id })
        .sort({ createdAt: -1 })
        .populate('assignedMaster', 'name')
        .lean(),
    ])

    if (!customer) {
      return NextResponse.json({ success: false, error: 'Mijoz topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: { customer, orders } })
  } catch (error) {
    console.error('Customer GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager'])
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params
    const body = await req.json()

    const customer = await Customer.findByIdAndUpdate(id, body, { new: true, runValidators: true })
    if (!customer) {
      return NextResponse.json({ success: false, error: 'Mijoz topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: customer })
  } catch (error) {
    console.error('Customer PUT error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin'])
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params

    const hasOrders = await Order.exists({ customer: id })
    if (hasOrders) {
      return NextResponse.json(
        { success: false, error: 'Buyurtmalari mavjud mijozni o\'chirish mumkin emas' },
        { status: 400 }
      )
    }

    await Customer.findByIdAndDelete(id)
    return NextResponse.json({ success: true, message: 'Mijoz o\'chirildi' })
  } catch (error) {
    console.error('Customer DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
