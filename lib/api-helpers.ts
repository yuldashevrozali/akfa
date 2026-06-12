import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { UserRole } from '@/types'

export async function getAuthSession() {
  const session = await auth()
  return session
}

export function requireAuth(session: { user?: { role?: UserRole } } | null, roles?: UserRole[]) {
  if (!session?.user) {
    return NextResponse.json({ error: 'Tizimga kirish talab qilinadi' }, { status: 401 })
  }
  if (roles && !roles.includes(session.user.role as UserRole)) {
    return NextResponse.json({ error: 'Ruxsat yo\'q' }, { status: 403 })
  }
  return null
}

export function successResponse(data: unknown, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 500) {
  return NextResponse.json({ success: false, error: message }, { status })
}
