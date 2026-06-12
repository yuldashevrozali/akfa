'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/layout/Header'
import StatsCard from '@/components/shared/StatsCard'
import { formatCurrency, getOrderStatusLabel } from '@/lib/utils'
import LoadingSpinner from '@/components/shared/LoadingSpinner'

interface ReportData {
  summary: { revenue: number; expenses: number; profit: number }
  orderStats: Array<{ _id: string; count: number; totalValue: number }>
  topCustomers: Array<{ _id: string; name: string; phone: string; totalDebt: number; totalOrders: number }>
  paymentMethods: Array<{ _id: string; total: number; count: number }>
  dailyRevenue: Array<{ _id: string; total: number }>
}

const METHOD_LABELS: Record<string, string> = {
  cash: 'Naqd pul',
  card: 'Karta',
  bank_transfer: "Bank o'tkazmasi",
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d.toISOString().split('T')[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0])

  const fetchReport = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/reports?from=${dateFrom}&to=${dateTo}`).then((r) => r.json())
    if (res.success) setData(res.data)
    setLoading(false)
  }, [dateFrom, dateTo])

  useEffect(() => { fetchReport() }, [fetchReport])

  return (
    <div>
      <Header title="Hisobotlar" subtitle="Moliyaviy tahlil va statistika" />

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-6 bg-white p-4 rounded-2xl border border-gray-100">
        <div className="flex gap-3 flex-wrap">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Dan</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Gacha</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="flex items-end">
          <button onClick={fetchReport}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700">
            Ko&apos;rish
          </button>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatsCard title="Jami daromad" value={formatCurrency(data.summary.revenue)} icon="💰" color="green" />
            <StatsCard title="Jami chiqim" value={formatCurrency(data.summary.expenses)} icon="💸" color="red" />
            <StatsCard
              title="Foyda"
              value={formatCurrency(data.summary.profit)}
              icon={data.summary.profit >= 0 ? '📈' : '📉'}
              color={data.summary.profit >= 0 ? 'blue' : 'red'}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Buyurtmalar statistikasi</h3>
              <div className="space-y-3">
                {data.orderStats.map((s) => (
                  <div key={s._id} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{getOrderStatusLabel(s._id)}</p>
                      <p className="text-xs text-gray-500">{s.count} ta buyurtma</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(s.totalValue)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">To&apos;lov usullari</h3>
              <div className="space-y-3">
                {data.paymentMethods.map((m) => (
                  <div key={m._id} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{METHOD_LABELS[m._id] ?? m._id}</p>
                      <p className="text-xs text-gray-500">{m.count} ta to&apos;lov</p>
                    </div>
                    <p className="text-sm font-semibold text-green-600">{formatCurrency(m.total)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {data.topCustomers.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Qarzdor mijozlar</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left pb-2 text-xs font-semibold text-gray-500">Mijoz</th>
                      <th className="text-left pb-2 text-xs font-semibold text-gray-500">Telefon</th>
                      <th className="text-right pb-2 text-xs font-semibold text-gray-500">Buyurtmalar</th>
                      <th className="text-right pb-2 text-xs font-semibold text-gray-500">Qarz</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topCustomers.map((c) => (
                      <tr key={c._id} className="border-b border-gray-50">
                        <td className="py-2 text-sm font-medium text-gray-900">{c.name}</td>
                        <td className="py-2 text-sm text-gray-600">{c.phone}</td>
                        <td className="py-2 text-sm text-gray-700 text-right">{c.totalOrders}</td>
                        <td className="py-2 text-sm font-bold text-red-600 text-right">{formatCurrency(c.totalDebt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.dailyRevenue.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Kunlik daromad</h3>
              <div className="space-y-2">
                {data.dailyRevenue.slice(-10).map((d) => (
                  <div key={d._id} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-24">{d._id}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${Math.min(100, (d.total / Math.max(...data.dailyRevenue.map((x) => x.total))) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-700 w-32 text-right">{formatCurrency(d.total)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
