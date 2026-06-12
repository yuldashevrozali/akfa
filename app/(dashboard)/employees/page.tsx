'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Modal from '@/components/shared/Modal'
import { formatCurrency, formatDate } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

interface Employee {
  _id: string
  name: string
  position: string
  phone: string
  email?: string
  salary: number
  hireDate: string
  isActive: boolean
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [form, setForm] = useState({
    name: '', position: '', phone: '', email: '', salary: 0,
    hireDate: new Date().toISOString().split('T')[0]
  })

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/employees?limit=50').then((r) => r.json())
    if (res.success) setEmployees(res.data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchEmployees() }, [fetchEmployees])

  function openAddModal() {
    setEditingEmployee(null)
    setForm({ name: '', position: '', phone: '', email: '', salary: 0, hireDate: new Date().toISOString().split('T')[0] })
    setShowModal(true)
  }

  function openEditModal(emp: Employee) {
    setEditingEmployee(emp)
    setForm({
      name: emp.name, position: emp.position, phone: emp.phone,
      email: emp.email ?? '', salary: emp.salary,
      hireDate: emp.hireDate.split('T')[0]
    })
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormLoading(true)
    try {
      const url = editingEmployee ? `/api/employees/${editingEmployee._id}` : '/api/employees'
      const method = editingEmployee ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      }).then((r) => r.json())
      if (res.success) { setShowModal(false); fetchEmployees() }
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Xodimni o\'chirmoqchimisiz?')) return
    await fetch(`/api/employees/${id}`, { method: 'DELETE' })
    fetchEmployees()
  }

  return (
    <div>
      <Header title="Xodimlar" subtitle={`Jami: ${employees.length} ta faol xodim`}>
        <button onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700">
          + Yangi xodim
        </button>
      </Header>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div key={emp._id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">{emp.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{emp.name}</p>
                    <p className="text-gray-500 text-xs">{emp.position}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Telefon:</span>
                  <span className="text-gray-900">{emp.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Maosh:</span>
                  <span className="font-medium text-green-600">{formatCurrency(emp.salary)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Ishga kirgan:</span>
                  <span className="text-gray-700">{formatDate(emp.hireDate)}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <button onClick={() => openEditModal(emp)}
                  className="flex-1 py-1.5 text-xs text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                  Tahrirlash
                </button>
                <button onClick={() => handleDelete(emp._id)}
                  className="flex-1 py-1.5 text-xs text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                  O&apos;chirish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}
        title={editingEmployee ? 'Xodimni tahrirlash' : 'Yangi xodim'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Ism *', name: 'name', type: 'text', required: true },
            { label: 'Lavozim *', name: 'position', type: 'text', required: true },
            { label: 'Telefon *', name: 'phone', type: 'text', required: true },
            { label: 'Email', name: 'email', type: 'email', required: false },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              <input type={f.type} required={f.required} value={(form as Record<string, string | number>)[f.name] as string}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Maosh</label>
              <input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} min={0}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ishga kirgan sana</label>
              <input type="date" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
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
