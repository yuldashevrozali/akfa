'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Modal from '@/components/shared/Modal'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

interface Payment {
  _id: string
  order: { orderNumber: string; totalPrice: number }
  customer: { name: string; phone: string }
  amount: number
  method: string
  type: string
  date: string
  note?: string
  receivedBy: { name: string }
}

const METHOD_LABELS: Record<string, string> = {
  cash: 'Naqd',
  card: 'Karta',
  bank_transfer: 'Bank o\'tkazmasi',
}

const TYPE_LABELS: Record<string, string> = {
  advance: 'Avans',
  partial: 'Qisman',
  full: 'To\'liq',
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [form, setForm] = useState({
    order: '', customer: '', amount: 0, method: 'cash', type: 'partial', date: '', note: ''
  })
  const [orders, setOrders] = useState<Array<{ _id: string; orderNumber: string; customer: { _id: string; name: string }; remainingDebt: number }>>([])

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/payments?limit=30').then((r) => r.json())
    if (res.success) { setPayments(res.data); setTotal(res.pagination.total) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchPayments() }, [fetchPayments])

  async function openModal() {
    const res = await fetch('/api/orders?limit=100').then((r) => r.json())
    if (res.success) setOrders(res.data.filter((o: { remainingDebt: number }) => o.remainingDebt > 0))
    setForm({ order: '', customer: '', amount: 0, method: 'cash', type: 'partial', date: new Date().toISOString().split('T')[0], note: '' })
    setShowModal(true)
  }

  function handleOrderChange(orderId: string) {
    const selected = orders.find((o) => o._id === orderId)
    setForm((prev) => ({
      ...prev,
      order: orderId,
      customer: selected?.customer._id ?? '',
      amount: selected?.remainingDebt ?? 0,
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormLoading(true)
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).then((r) => r.json())
      if (res.success) { setShowModal(false); fetchPayments() }
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div>
      <Header title="To'lovlar" subtitle={`Jami: ${total} ta`}>
        <button onClick={openModal}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700">
          + Yangi to&apos;lov
        </button>
      </Header>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop jadval */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Buyurtma</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mijoz</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Summa</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Usul</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tur</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Sana</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qabul qildi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">To&apos;lovlar topilmadi</td></tr>
                ) : payments.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">{p.order?.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{p.customer?.name}</p>
                      <p className="text-xs text-gray-400">{p.customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-green-600">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                        {METHOD_LABELS[p.method] ?? p.method}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs">
                        {TYPE_LABELS[p.type] ?? p.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDateTime(p.date)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.receivedBy?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile kartalar */}
          <div className="sm:hidden divide-y divide-gray-100">
            {payments.length === 0 ? (
              <p className="text-center py-12 text-gray-400 text-sm">To&apos;lovlar topilmadi</p>
            ) : payments.map((p) => (
              <div key={p._id} className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-blue-600">{p.order?.orderNumber}</span>
                  <span className="text-base font-bold text-green-600">{formatCurrency(p.amount)}</span>
                </div>
                <p className="text-sm font-medium text-gray-900">{p.customer?.name}</p>
                <p className="text-xs text-gray-400 mb-2">{p.customer?.phone}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                    {METHOD_LABELS[p.method] ?? p.method}
                  </span>
                  <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs">
                    {TYPE_LABELS[p.type] ?? p.type}
                  </span>
                  <span className="text-xs text-gray-500">{formatDateTime(p.date)}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Qabul: {p.receivedBy?.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Yangi to'lov">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buyurtma *</label>
            <select value={form.order} onChange={(e) => handleOrderChange(e.target.value)} required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Buyurtmani tanlang</option>
              {orders.map((o) => (
                <option key={o._id} value={o._id}>
                  {o.orderNumber} - {o.customer.name} (Qarz: {formatCurrency(o.remainingDebt)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Summa *</label>
            <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required min={1}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Usul</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="cash">Naqd</option>
                <option value="card">Karta</option>
                <option value="bank_transfer">Bank o&apos;tkazmasi</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tur</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="advance">Avans</option>
                <option value="partial">Qisman</option>
                <option value="full">To&apos;liq</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sana</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Izoh</label>
            <input type="text" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50">Bekor</button>
            <button type="submit" disabled={formLoading}
              className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-60">
              {formLoading ? 'Saqlanmoqda...' : "To'lovni qayd etish"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
