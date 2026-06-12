import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import WarehouseItem from '@/models/WarehouseItem'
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
    const search = searchParams.get('search') ?? ''
    const lowStock = searchParams.get('lowStock') === 'true'

    const filter: Record<string, unknown> = {}
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ]
    }
    if (lowStock) {
      filter.$expr = { $lte: ['$quantity', '$minimumStock'] }
    }

    const [items, total] = await Promise.all([
      WarehouseItem.find(filter)
        .sort({ name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('supplier', 'name phone')
        .lean(),
      WarehouseItem.countDocuments(filter),
    ])

    return NextResponse.json({
      success: true,
      data: items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Warehouse GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager', 'warehouse_manager'])
    if (authError) return authError

    await connectToDatabase()
    const body = await req.json()

    const item = await WarehouseItem.create({ ...body, lastUpdated: new Date() })
    return NextResponse.json({ success: true, data: item }, { status: 201 })
  } catch (error) {
    console.error('Warehouse POST error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
