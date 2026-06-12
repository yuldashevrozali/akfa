import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Employee from '@/models/Employee'
import { getAuthSession, requireAuth } from '@/lib/api-helpers'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getAuthSession()
    const authError = requireAuth(session, ['admin'])
    if (authError) return authError

    await connectToDatabase()
    const { id } = await params
    const body = await req.json()

    const employee = await Employee.findByIdAndUpdate(id, body, { new: true, runValidators: true })
    if (!employee) {
      return NextResponse.json({ success: false, error: 'Xodim topilmadi' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: employee })
  } catch (error) {
    console.error('Employee PUT error:', error)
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

    await Employee.findByIdAndUpdate(id, { isActive: false })
    return NextResponse.json({ success: true, message: 'Xodim o\'chirildi' })
  } catch (error) {
    console.error('Employee DELETE error:', error)
    return NextResponse.json({ success: false, error: 'Server xatosi' }, { status: 500 })
  }
}
