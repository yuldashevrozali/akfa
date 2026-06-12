'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import ReceiptModal from '@/components/orders/ReceiptModal'
import { OrderStatusBadge } from '@/components/shared/Badge'
import { formatCurrency, formatDate, getOrderStatusLabel } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

interface Order {
  _id: string
  orderNumber: string
  customer: { _id: string; name: string; phone: string; email?: string; address?: string }
  saleType?: 'ulgurji' | 'chakana'
  doorType: string
  width: number
  height: number
  material: string
  color: string
  quantity: number
  price: number
  totalPrice: number
  advancePayment: number
  remainingDebt: number
  status: string
  deliveryStatus: string
  deadline: string
  notes?: string
  assignedMaster?: { name: string; phone?: string }
  createdBy: { name: string }
  createdAt: string
}

const STATUSES = [
  'new', 'measured', 'in_production', 'painting', 'ready', 'delivered', 'completed', 'cancelled',
]

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((res) => { if (res.success) setOrder(res.data) })
      .finally(() => setLoading(false))
  }, [id])

  async function updateStatus(status: string) {
    setUpdating(true)
    const res = await fetch(`/api/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).then((r) => r.json())

    if (res.success) setOrder((prev) => prev ? { ...prev, status } : prev)
    setUpdating(false)
  }

  if (loading) return <LoadingSpinner />
  if (!order) return <div className="text-center py-12 text-gray-500">Buyurtma topilmadi</div>

  return (
    <div>
      <Header title={`Savdo: ${order.orderNumber}`} subtitle={`Yaratildi: ${formatDate(order.createdAt)}`}>
        <button onClick={() => setShowReceipt(true)} className="px-4 py-2 bg-gray-900 text-white text-sm rounded-xl hover:bg-gray-800">
          🧾 Chek
        </button>
        <button onClick={() => router.back()} className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-xl hover:bg-gray-50">
          ← Orqaga
        </button>
      </Header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Savdo ma&apos;lumotlari</h2>
              {order.saleType && (
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  order.saleType === 'ulgurji'
                    ? 'bg-purple-100 text-purple-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {order.saleType === 'ulgurji' ? '🏭 Ulgurji' : '🏪 Chakana'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                ['Eshik turi', order.doorType],
                ['Material', order.material],
                ['Rang', order.color],
                ['Kenglik', `${order.width} sm`],
                ['Balandlik', `${order.height} sm`],
                ['Miqdor', `${order.quantity} dona`],
                ['Muddat', formatDate(order.deadline)],
                ['Usta', order.assignedMaster?.name ?? 'Tayinlanmagan'],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>
            {order.notes && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-1">Izoh</p>
                <p className="text-sm text-gray-700">{order.notes}</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Moliya</h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Narx (dona):</span>
                <span className="font-medium">{formatCurrency(order.price)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Miqdor:</span>
                <span className="font-medium">{order.quantity} dona</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-3">
                <span className="text-gray-600">Jami narx:</span>
                <span className="font-bold text-lg">{formatCurrency(order.totalPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">To&apos;langan:</span>
                <span className="font-medium text-green-600">{formatCurrency(order.advancePayment)}</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-3">
                <span className="text-gray-600">Qolgan qarz:</span>
                <span className={`font-bold text-lg ${order.remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(order.remainingDebt)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Holat</h2>
            <div className="mb-4">
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="space-y-2">
              <p className="text-xs text-gray-500 font-medium uppercase mb-2">Statusni o&apos;zgartirish:</p>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => updateStatus(s)}
                  disabled={updating || order.status === s}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    order.status === s
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'hover:bg-gray-50 text-gray-600'
                  } disabled:opacity-50`}
                >
                  {order.status === s ? '✓ ' : ''}
                  {getOrderStatusLabel(s)}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Mijoz</h2>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">{order.customer.name}</p>
              <p className="text-sm text-gray-600">{order.customer.phone}</p>
              {order.customer.email && <p className="text-sm text-gray-600">{order.customer.email}</p>}
              {order.customer.address && <p className="text-sm text-gray-500">{order.customer.address}</p>}
            </div>
          </div>
        </div>
      </div>

      {showReceipt && <ReceiptModal order={order} onClose={() => setShowReceipt(false)} />}
    </div>
  )
}
