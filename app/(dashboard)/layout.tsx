import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import MobileLayout from '@/components/layout/MobileLayout'
import type { UserRole } from '@/types'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  return (
    <MobileLayout userRole={session.user.role as UserRole} userName={session.user.name ?? ''}>
      {children}
    </MobileLayout>
  )
}
