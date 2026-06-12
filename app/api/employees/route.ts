import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Employee from '@/models/Employee'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin', 'manager'])
    if (authError) return authError

    await connectToDatabase()

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const limit = parseInt(searchParams.get('limit') ?? '20')

    const [employees, total] = await Promise.all([
      Employee.find({ isActive: true })
        .sort({ name: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Employee.countDocuments({ isActive: true }),
    ])

    return NextResponse.json({
      success: true,
      data: employees,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('Employees GET error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin'])
    if (authError) return authError

    await connectToDatabase()
    const body = await req.json()

    const employee = await Employee.create(body)
    return NextResponse.json({ success: true, data: employee }, { status: 201 })
  } catch (error) {
    console.error('Employees POST error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
