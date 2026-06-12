import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'
import { buildReceiptPdf, type ReceiptOrder } from '@/lib/receipt'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params

    const order = await Order.findById(id).populate('customer', 'name phone').lean<ReceiptOrder>()
    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    const pdf = buildReceiptPdf(order)

    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="chek-${order.orderNumber}.pdf"`,
      },
    })
  } catch (error) {
    console.error('Receipt GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
