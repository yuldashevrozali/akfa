'use client'

import { useState, useEffect } from 'react'

interface Customer {
  _id: string
  name: string
  phone: string
}

interface User {
  _id: string
  name: string
  role: string
}

interface OrderFormData {
  customer: string
  saleType: 'ulgurji' | 'chakana'
  doorType: string
  width: number
  height: number
  material: string
  color: string
  quantity: number
  price: number
  advancePayment: number
  deadline: string
  notes: string
  assignedMaster: string
}

interface OrderFormProps {
  onSubmit: (data: OrderFormData) => Promise<void>
  onCancel: () => void
  initialData?: Partial<OrderFormData>
  loading?: boolean
}

const DOOR_TYPES = ['MDF Eshik', 'Metall Eshik', 'Shpon Eshik', 'PVC Eshik', 'Profilaktik Eshik', 'Manzil eshik']
const MATERIALS = ['MDF', 'Metall', 'Shpon', 'PVC', 'Alyuminiy', 'Yog\'och']
const COLORS = ['Oq', 'Qora', 'Kulrang', 'Kremov', 'Yog\'och (Tik)', 'Yog\'och (Eman)', 'Bronza', 'Kumush']

export default function OrderForm({ onSubmit, onCancel, initialData, loading }: OrderFormProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [masters, setMasters] = useState<User[]>([])
  const [formData, setFormData] = useState<OrderFormData>({
    customer: initialData?.customer ?? '',
    saleType: initialData?.saleType ?? 'chakana',
    doorType: initialData?.doorType ?? 'MDF Eshik',
    width: initialData?.width ?? 90,
    height: initialData?.height ?? 200,
    material: initialData?.material ?? 'MDF',
    color: initialData?.color ?? 'Oq',
    quantity: initialData?.quantity ?? 1,
    price: initialData?.price ?? 0,
    advancePayment: initialData?.advancePayment ?? 0,
    deadline: initialData?.deadline ?? '',
    notes: initialData?.notes ?? '',
    assignedMaster: initialData?.assignedMaster ?? '',
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/customers?limit=100').then((r) => r.json()),
      fetch('/api/employees?limit=100').then((r) => r.json()),
    ]).then(([custRes, empRes]) => {
      if (custRes.success) setCustomers(custRes.data)
      if (empRes.success) setMasters(empRes.data)
    })
  }, [])

  const totalPrice = formData.price * formData.quantity
  const remainingDebt = totalPrice - formData.advancePayment

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Savdo turi */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Savdo turi *</label>
        <div className="flex gap-3">
          {([
            { value: 'chakana', label: '🏪 Chakana', desc: 'Yakka shaxs' },
            { value: 'ulgurji', label: '🏭 Ulgurji', desc: 'Katta miqdor' },
          ] as const).map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, saleType: t.value }))}
              className={`flex-1 py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all text-left ${
                formData.saleType === t.value
                  ? t.value === 'ulgurji'
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <div>{t.label}</div>
              <div className="text-xs font-normal opacity-70 mt-0.5">{t.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Mijoz <span className="text-gray-400 font-normal text-xs">(ixtiyoriy)</span></label>
          <select name="customer" value={formData.customer} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Mijozni tanlang (ixtiyoriy)</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>{c.name} - {c.phone}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Eshik turi *</label>
          <select name="doorType" value={formData.doorType} onChange={handleChange} required
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {DOOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Material *</label>
          <select name="material" value={formData.material} onChange={handleChange} required
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rang *</label>
          <select name="color" value={formData.color} onChange={handleChange} required
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            {COLORS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kenglik (sm) *</label>
          <input type="number" name="width" value={formData.width} onChange={handleChange} required min={50} max={150}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Balandlik (sm) *</label>
          <input type="number" name="height" value={formData.height} onChange={handleChange} required min={150} max={250}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Miqdor *</label>
          <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required min={1}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Narx (dona) *</label>
          <input type="number" name="price" value={formData.price} onChange={handleChange} required min={0}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Avans to&apos;lov</label>
          <input type="number" name="advancePayment" value={formData.advancePayment} onChange={handleChange} min={0} max={totalPrice}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Muddat *</label>
          <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tayinlangan usta</label>
          <select name="assignedMaster" value={formData.assignedMaster} onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Usta tanlanmagan</option>
            {masters.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Izoh</label>
          <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Jami narx:</span>
          <span className="font-semibold">{totalPrice.toLocaleString('uz-UZ')} UZS</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Avans:</span>
          <span className="font-semibold text-green-600">{formData.advancePayment.toLocaleString('uz-UZ')} UZS</span>
        </div>
        <div className="flex justify-between text-sm border-t pt-2">
          <span className="text-gray-600">Qolgan qarz:</span>
          <span className={`font-bold ${remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {remainingDebt.toLocaleString('uz-UZ')} UZs
          </span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
          Bekor qilish
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
          {loading ? 'Saqlanmoqda...' : 'Saqlash'}
        </button>
      </div>
    </form>
  )
}
