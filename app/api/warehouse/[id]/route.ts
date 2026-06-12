import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import WarehouseItem from '@/models/WarehouseItem'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'warehouse_manager'])
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params
    const body = await req.json()

    const item = await WarehouseItem.findByIdAndUpdate(
      id,
      { ...body, lastUpdated: new Date() },
      { new: true, runValidators: true }
    ).populate('supplier', 'name phone')

    if (!item) {
      return NextResponse.json({ success: false, error: 'Material topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: item })
  } catch (error) {
    console.error('Warehouse PUT error:', error)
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

    const item = await WarehouseItem.findByIdAndDelete(id)
    if (!item) {
      return NextResponse.json({ success: false, error: 'Material topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Material o\'chirildi' })
  } catch (error) {
    console.error('Warehouse DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
