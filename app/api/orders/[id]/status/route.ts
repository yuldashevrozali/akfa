import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'
import type { OrderStatus } from '@/types'

const VALID_STATUSES: OrderStatus[] = [
  'new', 'measured', 'in_production', 'painting', 'ready', 'delivered', 'completed', 'cancelled',
]

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'master'])
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params
    const { status } = await req.json()

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ success: false, error: 'Noto\'g\'ri status' }, { status: 400 })
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('customer', 'name phone')

    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: order })
  } catch (error) {
    console.error('Order status update error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
