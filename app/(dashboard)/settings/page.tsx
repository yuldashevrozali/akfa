'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'

export default function SettingsPage() {
  const [seedLoading, setSeedLoading] = useState(false)
  const [seedResult, setSeedResult] = useState<string | null>(null)

  async function runSeed() {
    if (!confirm('Barcha ma\'lumotlar o\'chiriladi va test data yuklanadi. Davom etasizmi?')) return
    setSeedLoading(true)
    setSeedResult(null)
    try {
      const res = await fetch('/api/seed', { method: 'POST' }).then((r) => r.json())
      setSeedResult(res.success ? `✅ ${res.message}` : `❌ ${res.error}`)
    } finally {
      setSeedLoading(false)
    }
  }

  return (
    <div>
      <Header title="Sozlamalar" subtitle="Tizim sozlamalari" />

      <div className="space-y-6 max-w-2xl">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-1">AKFA CRM</h2>
          <p className="text-sm text-gray-500 mb-4">Eshik ishlab chiqarish korxonasi uchun CRM tizimi</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-500">Versiya:</span> <span className="font-medium">1.0.0</span></div>
            <div><span className="text-gray-500">Texnologiya:</span> <span className="font-medium">Next.js 15</span></div>
            <div><span className="text-gray-500">Database:</span> <span className="font-medium">MongoDB</span></div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Rollar va ruxsatlar</h2>
          <div className="space-y-3">
            {[
              { role: 'Admin', desc: 'Barcha sahifalar va funksiyalarga kirish', color: 'red' },
              { role: 'Manager', desc: 'Buyurtmalar, mijozlar, to\'lovlar, ombor', color: 'blue' },
              { role: 'Master / Usta', desc: 'Buyurtmalar va ishlab chiqarish statusini o\'zgartirish', color: 'orange' },
              { role: 'Ombor mudiri', desc: 'Ombor materiallarini boshqarish', color: 'green' },
              { role: 'Hisobchi', desc: 'To\'lovlar va hisobotlar', color: 'purple' },
            ].map((r) => (
              <div key={r.role} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full bg-${r.color}-100 text-${r.color}-700 mt-0.5`}>
                  {r.role}
                </span>
                <p className="text-sm text-gray-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-red-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-1">Test ma&apos;lumotlar</h2>
          <p className="text-sm text-gray-500 mb-4">
            Tizimni sinab ko&apos;rish uchun test ma&apos;lumotlar yuklash (barcha joriy ma&apos;lumotlar o&apos;chiriladi)
          </p>
          <div className="bg-gray-50 rounded-xl p-3 mb-4 text-xs text-gray-600">
            <p className="font-medium mb-1">Test hisoblar:</p>
            <p>Admin: admin@akfa.uz / admin123</p>
            <p>Menejer: manager@akfa.uz / manager123</p>
            <p>Usta: master@akfa.uz / master123</p>
            <p>Ombor: warehouse@akfa.uz / warehouse123</p>
            <p>Hisobchi: accountant@akfa.uz / accountant123</p>
          </div>
          {seedResult && (
            <div className={`mb-3 p-3 rounded-xl text-sm ${seedResult.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {seedResult}
            </div>
          )}
          <button onClick={runSeed} disabled={seedLoading}
            className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-xl hover:bg-red-600 disabled:opacity-60 transition-colors">
            {seedLoading ? 'Yuklanmoqda...' : '🔄 Test ma\'lumotlarini yuklash'}
          </button>
        </div>
      </div>
    </div>
  )
}
