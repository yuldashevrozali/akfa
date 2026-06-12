'use client'

import { useState, useEffect, use } from 'react'
import Header from '@/components/layout/Header'
import { OrderStatusBadge } from '@/components/shared/Badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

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

interface Order {
  _id: string
  orderNumber: string
  doorType: string
  status: string
  totalPrice: number
  remainingDebt: number
  deadline: string
}

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/customers/${id}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success) {
          setCustomer(res.data.customer)
          setOrders(res.data.orders)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!customer) return <div className="text-center py-12 text-gray-500">Mijoz topilmadi</div>

  return (
    <div>
      <Header title={customer.name} subtitle={customer.phone}>
        <button onClick={() => router.back()}
          className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-xl hover:bg-gray-50">
          ← Orqaga
        </button>
      </Header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Mijoz ma&apos;lumotlari</h2>
            {[
              ['Ism', customer.name],
              ['Telefon', customer.phone],
              ['Email', customer.email ?? '-'],
              ['Manzil', customer.address ?? '-'],
              ['Qo\'shilgan', formatDate(customer.createdAt)],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm font-medium text-gray-900">{value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 mt-4">
            <h2 className="font-semibold text-gray-900 mb-4">Statistika</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Jami buyurtmalar</span>
                <span className="font-bold text-gray-900">{customer.totalOrders}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Umumiy qarz</span>
                <span className={`font-bold ${customer.totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(customer.totalDebt)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Buyurtmalar</h2>
              <Link href={`/orders?customer=${id}`}
                className="text-sm text-blue-600 hover:text-blue-700">Barchasini ko&apos;rish</Link>
            </div>
            {/* Desktop jadval */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-50 bg-gray-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Raqam</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Turi</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Narx</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Qarz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm">Buyurtmalar yo&apos;q</td></tr>
                  ) : orders.map((o) => (
                    <tr key={o._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Link href={`/orders/${o._id}`} className="text-blue-600 hover:underline text-sm font-medium">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{o.doorType}</td>
                      <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
                      <td className="px-4 py-3 text-sm text-gray-700">{formatCurrency(o.totalPrice)}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={o.remainingDebt > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                          {formatCurrency(o.remainingDebt)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile kartalar */}
            <div className="sm:hidden divide-y divide-gray-100">
              {orders.length === 0 ? (
                <p className="text-center py-8 text-gray-400 text-sm">Buyurtmalar yo&apos;q</p>
              ) : orders.map((o) => (
                <div key={o._id} className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <Link href={`/orders/${o._id}`} className="text-blue-600 font-semibold text-sm">
                      {o.orderNumber}
                    </Link>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{o.doorType}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{formatCurrency(o.totalPrice)}</span>
                    <span className={`text-sm font-medium ${o.remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      Qarz: {formatCurrency(o.remainingDebt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
