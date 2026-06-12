'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import { OrderStatusBadge } from '@/components/shared/Badge'
import { formatDate, getOrderStatusLabel } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import Link from 'next/link'

interface Order {
  _id: string
  orderNumber: string
  customer: { name: string; phone: string }
  doorType: string
  quantity: number
  status: string
  deadline: string
  assignedMaster?: { name: string }
  color: string
  material: string
}

const PRODUCTION_STATUSES = ['measured', 'in_production', 'painting', 'ready']

export default function ProductionPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('')

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '50' })
    if (statusFilter) {
      params.set('status', statusFilter)
    } else {
      params.set('status', 'in_production')
    }
    const res = await fetch(`/api/orders?${params}`).then((r) => r.json())
    if (res.success) setOrders(res.data)
    setLoading(false)
  }, [statusFilter])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  async function updateStatus(orderId: string, status: string) {
    setUpdatingId(orderId)
    await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setUpdatingId(null)
    fetchOrders()
  }

  const nextStatus: Record<string, string> = {
    measured: 'in_production',
    in_production: 'painting',
    painting: 'ready',
    ready: 'delivered',
  }

  const nextStatusLabel: Record<string, string> = {
    measured: 'Ishlab chiqarishga yuborish',
    in_production: 'Bo\'yoqqa yuborish',
    painting: 'Tayyor deb belgilash',
    ready: 'Yetkazildi',
  }

  return (
    <div>
      <Header title="Ishlab chiqarish" subtitle="Jarayondagi buyurtmalar" />

      <div className="flex gap-2 mb-5 flex-wrap">
        {[{ value: 'in_production', label: 'Ishlab chiqarish' }, ...PRODUCTION_STATUSES.slice(0, 4).map((s) => ({ value: s, label: getOrderStatusLabel(s) }))].filter((v, i, a) => a.findIndex((x) => x.value === v.value) === i).map((f) => (
          <button key={f.value} onClick={() => setStatusFilter(f.value === statusFilter ? '' : f.value)}
            className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${statusFilter === f.value ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {f.label}
          </button>
        ))}
        <button onClick={() => setStatusFilter('')}
          className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${statusFilter === '' ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          Barchasi
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {orders.length === 0 ? (
            <div className="col-span-3 text-center py-12 text-gray-400">Buyurtmalar topilmadi</div>
          ) : orders.map((order) => {
            const isOverdue = new Date(order.deadline) < new Date()
            const next = nextStatus[order.status]
            return (
              <div key={order._id} className={`bg-white rounded-2xl border p-5 hover:shadow-md transition-shadow ${isOverdue ? 'border-red-200' : 'border-gray-100'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <Link href={`/orders/${order._id}`} className="text-blue-600 font-semibold hover:underline text-sm">
                      {order.orderNumber}
                    </Link>
                    {isOverdue && <span className="ml-2 text-xs text-red-500">⏰ Kechikdi!</span>}
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs">👤</span>
                    <span className="text-sm font-medium text-gray-900">{order.customer?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs">🚪</span>
                    <span className="text-sm text-gray-700">{order.doorType} - {order.color}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs">📦</span>
                    <span className="text-sm text-gray-700">{order.material} · {order.quantity} dona</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs">📅</span>
                    <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                      {formatDate(order.deadline)}
                    </span>
                  </div>
                  {order.assignedMaster && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 text-xs">🔧</span>
                      <span className="text-sm text-gray-700">{order.assignedMaster.name}</span>
                    </div>
                  )}
                </div>

                {next && (
                  <button
                    onClick={() => updateStatus(order._id, next)}
                    disabled={updatingId === order._id}
                    className="w-full py-2 bg-blue-600 text-white text-xs font-medium rounded-xl hover:bg-blue-700 disabled:opacity-60 transition-colors"
                  >
                    {updatingId === order._id ? 'Yangilanmoqda...' : nextStatusLabel[order.status]}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
