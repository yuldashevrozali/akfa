'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Modal from '@/components/shared/Modal'
import { formatCurrency, formatDate } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

interface WarehouseItem {
  _id: string
  name: string
  category: string
  unit: string
  quantity: number
  minimumStock: number
  purchasePrice: number
  supplier?: { name: string }
  lastUpdated: string
}

interface ItemForm {
  name: string
  category: string
  unit: string
  quantity: number
  minimumStock: number
  purchasePrice: number
}

export default function WarehousePage() {
  const [items, setItems] = useState<WarehouseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState<WarehouseItem | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [lowStockOnly, setLowStockOnly] = useState(false)
  const [total, setTotal] = useState(0)
  const [form, setForm] = useState<ItemForm>({ name: '', category: '', unit: 'dona', quantity: 0, minimumStock: 0, purchasePrice: 0 })

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '50' })
    if (search) params.set('search', search)
    if (lowStockOnly) params.set('lowStock', 'true')
    const res = await fetch(`/api/warehouse?${params}`).then((r) => r.json())
    if (res.success) { setItems(res.data); setTotal(res.pagination.total) }
    setLoading(false)
  }, [search, lowStockOnly])

  useEffect(() => { fetchItems() }, [fetchItems])

  function openAddModal() {
    setEditingItem(null)
    setForm({ name: '', category: '', unit: 'dona', quantity: 0, minimumStock: 0, purchasePrice: 0 })
    setShowModal(true)
  }

  function openEditModal(item: WarehouseItem) {
    setEditingItem(item)
    setForm({
      name: item.name, category: item.category, unit: item.unit,
      quantity: item.quantity, minimumStock: item.minimumStock, purchasePrice: item.purchasePrice
    })
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormLoading(true)
    try {
      const url = editingItem ? `/api/warehouse/${editingItem._id}` : '/api/warehouse'
      const method = editingItem ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).then((r) => r.json())
      if (res.success) { setShowModal(false); fetchItems() }
    } finally {
      setFormLoading(false)
    }
  }

  const lowStockCount = items.filter((i) => i.quantity <= i.minimumStock).length

  return (
    <div>
      <Header title="Ombor" subtitle={`Jami: ${total} ta material`}>
        <button onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700">
          + Yangi material
        </button>
      </Header>

      {lowStockCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-5 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-semibold text-yellow-800">{lowStockCount} ta material kam!</p>
            <p className="text-sm text-yellow-600">Minimum miqdordan kam bo&apos;lgan materiallar mavjud</p>
          </div>
          <button onClick={() => setLowStockOnly(true)}
            className="ml-auto text-sm text-yellow-700 hover:text-yellow-900 font-medium">Ko&apos;rish →</button>
        </div>
      )}

      <div className="flex gap-3 mb-5">
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Material nomini qidirish..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <button onClick={() => setLowStockOnly(!lowStockOnly)}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${lowStockOnly ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
          Kam materiallar
        </button>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Desktop jadval */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Material</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Kategoriya</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Miqdor</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Min.</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Narx</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Yetkazuvchi</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Yangilangan</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {items.length === 0 ? (
                  <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">Materiallar topilmadi</td></tr>
                ) : items.map((item) => {
                  const isLow = item.quantity <= item.minimumStock
                  return (
                    <tr key={item._id} className={`hover:bg-gray-50 ${isLow ? 'bg-yellow-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {isLow && <span className="text-yellow-500 text-xs">⚠</span>}
                          <span className="text-sm font-medium text-gray-900">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{item.category}</td>
                      <td className="px-4 py-3">
                        <span className={`text-sm font-medium ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                          {item.quantity} {item.unit}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{item.minimumStock} {item.unit}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(item.purchasePrice)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{item.supplier?.name ?? '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(item.lastUpdated)}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => openEditModal(item)} className="text-xs text-blue-600 hover:underline">
                          Tahrirlash
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile kartalar */}
          <div className="sm:hidden divide-y divide-gray-100">
            {items.length === 0 ? (
              <p className="text-center py-12 text-gray-400 text-sm">Materiallar topilmadi</p>
            ) : items.map((item) => {
              const isLow = item.quantity <= item.minimumStock
              return (
                <div key={item._id} className={`p-4 ${isLow ? 'bg-yellow-50/50' : ''}`}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1">
                      {isLow && <span className="text-yellow-500 text-sm">⚠</span>}
                      <span className="text-sm font-medium text-gray-900">{item.name}</span>
                    </div>
                    <button onClick={() => openEditModal(item)}
                      className="text-xs text-blue-600 border border-blue-200 rounded-lg px-2 py-1">
                      Tahrirlash
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{item.category}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className={`text-sm font-medium ${isLow ? 'text-red-600' : 'text-gray-900'}`}>
                        {item.quantity} {item.unit}
                      </span>
                      <span className="text-xs text-gray-400 ml-1">(min: {item.minimumStock})</span>
                    </div>
                    <span className="text-sm text-gray-700">{formatCurrency(item.purchasePrice)}</span>
                  </div>
                  {item.supplier?.name && (
                    <p className="text-xs text-gray-500 mt-1">Yetkazuvchi: {item.supplier.name}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={editingItem ? 'Materialni tahrirlash' : 'Yangi material'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Material nomi *', name: 'name', type: 'text', required: true },
            { label: 'Kategoriya *', name: 'category', type: 'text', required: true },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input type={f.type} required={f.required} value={(form as unknown as Record<string, string>)[f.name]}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Miqdor</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} min={0}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minimum</label>
              <input type="number" value={form.minimumStock} onChange={(e) => setForm({ ...form, minimumStock: Number(e.target.value) })} min={0}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">O&apos;lchov</label>
              <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Narx</label>
            <input type="number" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} min={0}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50">Bekor</button>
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
