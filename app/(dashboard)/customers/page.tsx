'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Modal from '@/components/shared/Modal'
import { formatCurrency, formatDate } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import Link from 'next/link'

interface Customer {
  _id: string
  name: string
  phone: string
  email?: string
  address?: string
  totalOrders: number
  totalDebt: number
  createdAt: string
}

interface CustomerForm {
  name: string
  phone: string
  email: string
  address: string
  notes: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [total, setTotal] = useState(0)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [form, setForm] = useState<CustomerForm>({ name: '', phone: '', email: '', address: '', notes: '' })

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '50' })
    if (search) params.set('search', search)
    const res = await fetch(`/api/customers?${params}`).then((r) => r.json())
    if (res.success) { setCustomers(res.data); setTotal(res.pagination.total) }
    setLoading(false)
  }, [search])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  function openAddModal() {
    setEditingCustomer(null)
    setForm({ name: '', phone: '', email: '', address: '', notes: '' })
    setShowModal(true)
  }

  function openEditModal(c: Customer) {
    setEditingCustomer(c)
    setForm({ name: c.name, phone: c.phone, email: c.email ?? '', address: c.address ?? '', notes: '' })
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormLoading(true)
    try {
      const url = editingCustomer ? `/api/customers/${editingCustomer._id}` : '/api/customers'
      const method = editingCustomer ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).then((r) => r.json())

      if (res.success) { setShowModal(false); fetchCustomers() }
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div>
      <Header title="Mijozlar" subtitle={`Jami: ${total} ta`}>
        <button onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors">
          + Yangi mijoz
        </button>
      </Header>

      <div className="mb-5">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Ism yoki telefon bo'yicha qidirish..."
          className="w-full sm:max-w-sm px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop jadval */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ism</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Telefon</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Manzil</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Buyurtmalar</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qarz</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qo&apos;shilgan</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {customers.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">Mijozlar topilmadi</td></tr>
                ) : customers.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/customers/${c._id}`} className="text-blue-600 hover:underline font-medium text-sm">
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.phone}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{c.address ?? '-'}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-700">{c.totalOrders}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={c.totalDebt > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                        {formatCurrency(c.totalDebt)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => openEditModal(c)}
                        className="text-xs text-blue-600 hover:underline">Tahrirlash</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile kartalar */}
          <div className="sm:hidden divide-y divide-gray-100">
            {customers.length === 0 ? (
              <p className="text-center py-12 text-gray-400 text-sm">Mijozlar topilmadi</p>
            ) : customers.map((c) => (
              <div key={c._id} className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <Link href={`/customers/${c._id}`} className="text-blue-600 font-semibold text-sm">
                    {c.name}
                  </Link>
                  <button onClick={() => openEditModal(c)}
                    className="text-xs text-blue-600 border border-blue-200 rounded-lg px-2 py-1">
                    Tahrirlash
                  </button>
                </div>
                <p className="text-sm text-gray-700">{c.phone}</p>
                {c.address && <p className="text-xs text-gray-500 mt-0.5">{c.address}</p>}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">{c.totalOrders} ta buyurtma · {formatDate(c.createdAt)}</span>
                  <span className={`text-sm font-medium ${c.totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(c.totalDebt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={editingCustomer ? 'Mijozni tahrirlash' : 'Yangi mijoz'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ism *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefon *</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Manzil</label>
            <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50">
              Bekor
            </button>
            <button type="submit" disabled={formLoading}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60">
              {formLoading ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
