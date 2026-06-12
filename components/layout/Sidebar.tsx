'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import type { UserRole } from '@/types'

interface NavItem {
  href: string
  label: string
  icon: string
  roles?: UserRole[]
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Bosh sahifa', icon: '📊' },
  { href: '/orders', label: 'Buyurtmalar', icon: '📋' },
  { href: '/customers', label: 'Mijozlar', icon: '👥' },
  { href: '/production', label: 'Ishlab chiqarish', icon: '🏭' },
  { href: '/payments', label: "To'lovlar", icon: '💰', roles: ['admin', 'manager', 'accountant'] },
  { href: '/warehouse', label: 'Ombor', icon: '📦', roles: ['admin', 'manager', 'warehouse_manager'] },
  { href: '/employees', label: 'Xodimlar', icon: '👨‍💼', roles: ['admin'] },
  { href: '/reports', label: 'Hisobotlar', icon: '📈', roles: ['admin', 'manager', 'accountant'] },
  { href: '/settings', label: 'Sozlamalar', icon: '⚙️', roles: ['admin', 'manager'] },
]

interface SidebarProps {
  userRole: UserRole
  userName: string
  onClose?: () => void
}

export default function Sidebar({ userRole, userName, onClose }: SidebarProps) {
  const pathname = usePathname()

  const filteredItems = navItems.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  )

  return (
    <div className="w-64 bg-gray-900 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-bold text-lg leading-tight">AKFA CRM</h1>
            <p className="text-gray-400 text-xs">Eshik Ishlab Chiqarish</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              aria-label="Yopish"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">{userName.charAt(0)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{userName}</p>
            <p className="text-gray-400 text-xs capitalize">{userRole}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-red-400 text-sm transition-colors"
        >
          <span>🚪</span>
          Chiqish
        </button>
      </div>
    </div>
  )
}
