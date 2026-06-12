import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { UserRole } from '@/types'

const PUBLIC_ROUTES = ['/login']

const ROLE_PERMISSIONS: Record<string, UserRole[]> = {
  '/employees': ['admin'],
  '/settings': ['admin', 'manager'],
  '/reports': ['admin', 'manager', 'accountant'],
  '/payments': ['admin', 'manager', 'accountant'],
  '/warehouse': ['admin', 'manager', 'warehouse_manager'],
}

export default auth((req: NextRequest & { auth: { user?: { role?: UserRole } } | null }) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    if (session?.user) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }
    return NextResponse.next()
  }

  if (!session?.user) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const userRole = session.user.role as UserRole

  for (const [route, allowedRoles] of Object.entries(ROLE_PERMISSIONS)) {
    if (pathname.startsWith(route) && !allowedRoles.includes(userRole)) {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
