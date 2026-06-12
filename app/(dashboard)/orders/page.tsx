'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Modal from '@/components/shared/Modal'
import OrderForm from '@/components/orders/OrderForm'
import ReceiptModal, { type ReceiptOrderInfo } from '@/components/orders/ReceiptModal'
import { OrderStatusBadge } from '@/components/shared/Badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import Link from 'next/link'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

const STATUS_FILTERS = [
  { value: '', label: 'Barchasi' },
  { value: 'new', label: 'Yangi' },
  { value: 'measured', label: "O'lchov" },
  { value: 'in_production', label: 'Ishlab chiqarish' },
  { value: 'painting', label: "Bo'yoq" },
  { value: 'ready', label: 'Tayyor' },
  { value: 'delivered', label: 'Yetkazildi' },
  { value: 'completed', label: 'Yakunlandi' },
]

type SaleType = 'chakana' | 'ulgurji'

interface Order {
  _id: string
  orderNumber: string
  customer: { name: string; phone: string }
  saleType: SaleType
  doorType: string
  quantity: number
  status: string
  totalPrice: number
  advancePayment: number
  remainingDebt: number
  deadline: string
  assignedMaster?: { name: string }
}

export default function SavdoPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [saleType, setSaleType] = useState<SaleType>('chakana')
  const [receiptOrder, setReceiptOrder] = useState<ReceiptOrderInfo | null>(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '15', saleType })
    if (statusFilter) params.set('status', statusFilter)
    if (search) params.set('search', search)

    const res = await fetch(`/api/orders?${params}`).then((r) => r.json())
    if (res.success) {
      setOrders(res.data)
      setTotal(res.pagination.total)
    }
    setLoading(false)
  }, [page, saleType, statusFilter, search])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  function handleTabChange(tab: SaleType) {
    setSaleType(tab)
    setPage(1)
    setStatusFilter('')
    setSearch('')
  }

  async function handleCreateOrder(data: Parameters<React.ComponentProps<typeof OrderForm>['onSubmit']>[0]) {
    setFormLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then((r) => r.json())

      if (res.success) {
        setShowModal(false)
        fetchOrders()
        // Savdo saqlangach darhol chekni taklif qilamiz
        setReceiptOrder(res.data)
      }
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div>
      <Header title="Savdo" subtitle={`Jami: ${total} ta`}>
        <button
          onClick={() => setShowModal(true)}
          className={`px-4 py-2 text-white text-sm font-medium rounded-xl transition-colors ${
            saleType === 'ulgurji'
              ? 'bg-purple-600 hover:bg-purple-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          + Yangi {saleType === 'ulgurji' ? 'ulgurji' : 'chakana'} savdo
        </button>
      </Header>

      {/* Savdo turi tablari */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl mb-5 w-full sm:w-auto sm:inline-flex">
        {([
          { value: 'chakana', label: '🏪 Chakana', sub: 'Yakka xaridor' },
          { value: 'ulgurji', label: '🏭 Ulgurji', sub: 'Katta miqdor' },
        ] as const).map((t) => (
          <button
            key={t.value}
            onClick={() => handleTabChange(t.value)}
            className={`flex-1 sm:flex-none flex flex-col items-center px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              saleType === t.value
                ? t.value === 'ulgurji'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{t.label}</span>
            <span className={`text-xs font-normal ${saleType === t.value ? 'opacity-80' : 'text-gray-400'}`}>
              {t.sub}
            </span>
          </button>
        ))}
      </div>

      {/* Filter va qidiruv */}
      <div className="flex flex-col gap-3 mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Qidiruv (raqam, eshik turi)..."
          className="w-full px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => { setStatusFilter(f.value); setPage(1) }}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                statusFilter === f.value
                  ? saleType === 'ulgurji'
                    ? 'bg-purple-600 text-white'
                    : 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop jadval */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Raqam</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mijoz</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Eshik turi</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Narx</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qarz</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Muddat</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Usta</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Chek</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-gray-400 text-sm">
                      {saleType === 'ulgurji' ? 'Ulgurji' : 'Chakana'} savdolar topilmadi
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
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
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-700">{order.doorType}</p>
                        <p className="text-xs text-gray-400">{order.quantity} dona</p>
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(order.totalPrice)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={order.remainingDebt > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                          {formatCurrency(order.remainingDebt)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        <span className={new Date(order.deadline) < new Date() && !['completed', 'delivered'].includes(order.status) ? 'text-red-600 font-medium' : ''}>
                          {formatDate(order.deadline)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {order.assignedMaster?.name ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setReceiptOrder(order)}
                          className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                          title="Chekni chiqarish yoki yuborish"
                        >
                          🧾 Chek
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile kartalar */}
          <div className="sm:hidden divide-y divide-gray-100">
            {orders.length === 0 ? (
              <p className="text-center py-12 text-gray-400 text-sm">
                {saleType === 'ulgurji' ? 'Ulgurji' : 'Chakana'} savdolar topilmadi
              </p>
            ) : orders.map((order) => {
              const isOverdue = new Date(order.deadline) < new Date() && !['completed', 'delivered'].includes(order.status)
              return (
                <div key={order._id} className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <Link href={`/orders/${order._id}`} className="text-blue-600 font-semibold text-sm">
                      {order.orderNumber}
                    </Link>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-sm font-medium text-gray-900">{order.customer?.name}</p>
                  <p className="text-xs text-gray-400 mb-2">{order.customer?.phone}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>{order.doorType} · {order.quantity} dona</span>
                    <span className={isOverdue ? 'text-red-600 font-medium' : ''}>{formatDate(order.deadline)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{formatCurrency(order.totalPrice)}</span>
                    <span className={`text-sm font-medium ${order.remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      Qarz: {formatCurrency(order.remainingDebt)}
                    </span>
                  </div>
                  {order.assignedMaster && (
                    <p className="text-xs text-gray-500 mt-1">Usta: {order.assignedMaster.name}</p>
                  )}
                  <button
                    onClick={() => setReceiptOrder(order)}
                    className="mt-2 w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    🧾 Chek
                  </button>
                </div>
              )
            })}
          </div>

          {total > 15 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-sm text-gray-500">{(page - 1) * 15 + 1}–{Math.min(page * 15, total)} / {total}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-3 py-1 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50">← Oldingi</button>
                <button onClick={() => setPage((p) => p + 1)} disabled={page * 15 >= total}
                  className="px-3 py-1 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50">Keyingi →</button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={`Yangi ${saleType === 'ulgurji' ? 'ulgurji' : 'chakana'} savdo`}
        size="xl"
      >
        <OrderForm
          onSubmit={handleCreateOrder}
          onCancel={() => setShowModal(false)}
          loading={formLoading}
          initialData={{ saleType }}
        />
      </Modal>

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  )
}
