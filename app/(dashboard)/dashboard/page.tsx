'use client'

import { useEffect, useState } from 'react'
import StatsCard from '@/components/shared/StatsCard'
import Header from '@/components/layout/Header'
import { formatCurrency, formatDate, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import Link from 'next/link'

interface DashboardData {
  stats: {
    totalOrders: number
    newOrders: number
    inProductionOrders: number
    readyOrders: number
    todayRevenue: number
    monthlyRevenue: number
    debtorCustomers: number
    lowStockItems: number
    overdueOrders: number
  }
  recentOrders: Array<{
    _id: string
    orderNumber: string
    customer: { name: string; phone: string }
    doorType: string
    status: string
    totalPrice: number
    remainingDebt: number
    deadline: string
  }>
  ordersByStatus: Array<{ _id: string; count: number }>
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  const stats = data?.stats

  return (
    <div>
      <Header
        title="Bosh sahifa"
        subtitle={`Bugun: ${new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        <StatsCard title="Jami buyurtmalar" value={stats?.totalOrders ?? 0} icon="📋" color="blue" />
        <StatsCard title="Yangi buyurtmalar" value={stats?.newOrders ?? 0} icon="🆕" color="green" />
        <StatsCard title="Ishlab chiqarishda" value={stats?.inProductionOrders ?? 0} icon="🏭" color="orange" />
        <StatsCard title="Tayyor" value={stats?.readyOrders ?? 0} icon="✅" color="purple" />
        <StatsCard
          title="Bugungi daromad"
          value={formatCurrency(stats?.todayRevenue ?? 0)}
          icon="💵"
          color="green"
        />
        <StatsCard
          title="Oylik daromad"
          value={formatCurrency(stats?.monthlyRevenue ?? 0)}
          icon="💰"
          color="blue"
        />
        <StatsCard
          title="Qarzdor mijozlar"
          value={stats?.debtorCustomers ?? 0}
          icon="⚠️"
          color="red"
          subtitle="To'lov qilmagan"
        />
        <StatsCard
          title="Kam materiallar"
          value={stats?.lowStockItems ?? 0}
          icon="📦"
          color="yellow"
          subtitle="Minimum chegarada"
        />
      </div>

      {(stats?.overdueOrders ?? 0) > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">⏰</span>
          <div>
            <p className="font-semibold text-red-800">
              {stats?.overdueOrders} ta buyurtma muddati o&apos;tgan!
            </p>
            <p className="text-sm text-red-600">Ushbu buyurtmalarni zudlik bilan ko&apos;rib chiqing</p>
          </div>
          <Link href="/orders?status=overdue" className="ml-auto text-sm text-red-600 hover:text-red-800 font-medium">
            Ko&apos;rish →
          </Link>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">So&apos;nggi buyurtmalar</h2>
          <Link href="/orders" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            Barchasini ko&apos;rish →
          </Link>
        </div>

        {/* Desktop jadval */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Raqam</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mijoz</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Eshik turi</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Narx</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qarz</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Muddat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data?.recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/orders/${order._id}`} className="text-blue-600 hover:underline font-medium text-sm">
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.customer?.name}</p>
                      <p className="text-xs text-gray-400">{order.customer?.phone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{order.doorType}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(order.totalPrice)}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={order.remainingDebt > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                      {formatCurrency(order.remainingDebt)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDate(order.deadline)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile kartalar */}
        <div className="sm:hidden divide-y divide-gray-100">
          {data?.recentOrders.map((order) => (
            <div key={order._id} className="p-4">
              <div className="flex items-center justify-between mb-1">
                <Link href={`/orders/${order._id}`} className="text-blue-600 font-semibold text-sm">
                  {order.orderNumber}
                </Link>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                  {getOrderStatusLabel(order.status)}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-900">{order.customer?.name}</p>
              <p className="text-xs text-gray-400 mb-2">{order.customer?.phone}</p>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <span>{order.doorType}</span>
                <span>{formatDate(order.deadline)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{formatCurrency(order.totalPrice)}</span>
                <span className={`text-sm font-medium ${order.remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  Qarz: {formatCurrency(order.remainingDebt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
