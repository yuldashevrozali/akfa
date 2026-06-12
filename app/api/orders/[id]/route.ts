import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params

    const order = await Order.findById(id)
      .populate('customer', 'name phone email address')
      .populate('assignedMaster', 'name email phone')
      .populate('createdBy', 'name')
      .lean()

    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: order })
  } catch (error) {
    console.error('Order GET error:', error)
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

    if (body.price || body.quantity || body.advancePayment !== undefined) {
      const existing = await Order.findById(id)
      if (!existing) {
        return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
      }
      const price = body.price ?? existing.price
      const quantity = body.quantity ?? existing.quantity
      const advance = body.advancePayment ?? existing.advancePayment
      body.totalPrice = price * quantity
      body.remainingDebt = body.totalPrice - advance
    }

    const order = await Order.findByIdAndUpdate(id, body, { new: true, runValidators: true })
      .populate('customer', 'name phone')
      .populate('assignedMaster', 'name')
      .populate('createdBy', 'name')

    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: order })
  } catch (error) {
    console.error('Order PUT error:', error)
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

    const order = await Order.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true })
    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Buyurtma bekor qilindi' })
  } catch (error) {
    console.error('Order DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
