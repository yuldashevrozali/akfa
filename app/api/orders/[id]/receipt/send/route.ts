import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Order from '@/models/Order'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'
import { buildReceiptPdf, receiptCaption, type ReceiptOrder } from '@/lib/receipt'
import { sendPdfViaUserbot } from '@/lib/telegram'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session)
    if (authError) return authError

    const { recipient } = await req.json()
    if (!recipient || typeof recipient !== 'string' || !recipient.trim()) {
      return NextResponse.json(
        { success: false, error: 'Telegram username yoki ID kiriting' },
        { status: 400 }
      )
    }

    await connectToDatabase()
    const { id } = await params

    const order = await Order.findById(id).populate('customer', 'name phone').lean<ReceiptOrder>()
    if (!order) {
      return NextResponse.json({ success: false, error: 'Buyurtma topilmadi' }, { status: 404 })
    }

    const pdf = buildReceiptPdf(order)
    await sendPdfViaUserbot(recipient, pdf, `chek-${order.orderNumber}.pdf`, receiptCaption(order))

    return NextResponse.json({ success: true, data: { sent: true, recipient } })
  } catch (error) {
    console.error('Receipt send error:', error)
    const message = error instanceof Error ? error.message : 'Server xatosi'
    // GramJS xatolarini foydalanuvchiga tushunarli qilish
    const friendly = /Cannot find any entity|No user has|USERNAME_NOT_OCCUPIED|Could not find the input entity/i.test(message)
      ? "Qabul qiluvchi topilmadi. Username (@misol) yoki telefon raqamni tekshiring. ID bo'yicha yuborish uchun userbot bu foydalanuvchi bilan avval yozishgan bo'lishi kerak."
      : message
    return NextResponse.json({ success: false, error: friendly }, { status: 500 })
  }
}
