'use client'

import { useState } from 'react'
import Modal from '@/components/shared/Modal'
import { formatCurrency } from '@/lib/utils'

export interface ReceiptOrderInfo {
  _id: string
  orderNumber: string
  totalPrice: number
  advancePayment: number
  remainingDebt: number
  customer?: { name?: string; phone?: string } | null
}

interface ReceiptModalProps {
  order: ReceiptOrderInfo | null
  onClose: () => void
}

export default function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  const [recipient, setRecipient] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)

  if (!order) return null

  function openPdf() {
    window.open(`/api/orders/${order!._id}/receipt`, '_blank')
  }

  async function sendTelegram() {
    if (!recipient.trim()) {
      setResult({ ok: false, message: 'Telegram username yoki ID kiriting' })
      return
    }
    setSending(true)
    setResult(null)
    try {
      const res = await fetch(`/api/orders/${order!._id}/receipt/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: recipient.trim() }),
      }).then((r) => r.json())

      setResult(
        res.success
          ? { ok: true, message: `Chek ${recipient.trim()} ga yuborildi ✓` }
          : { ok: false, message: res.error ?? 'Yuborishda xato' }
      )
    } catch {
      setResult({ ok: false, message: 'Tarmoq xatosi. Qayta urinib ko\'ring' })
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={`Chek: ${order.orderNumber}`} size="md">
      <div className="space-y-5">
        {/* Chek xulosasi */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
          {order.customer?.name && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Mijoz:</span>
              <span className="font-medium">{order.customer.name}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Jami summa:</span>
            <span className="font-bold">{formatCurrency(order.totalPrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">To&apos;landi (avans):</span>
            <span className="font-semibold text-green-600">{formatCurrency(order.advancePayment)}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span className="text-gray-600">Qolgan qarz:</span>
            <span className={`font-bold ${order.remainingDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {order.remainingDebt > 0 ? formatCurrency(order.remainingDebt) : "To'liq to'langan"}
            </span>
          </div>
        </div>

        {/* PDF chiqarish */}
        <button
          onClick={openPdf}
          className="w-full px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors"
        >
          📄 PDF chiqarish
        </button>

        {/* Telegram orqali yuborish */}
        <div className="border-t pt-4 space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Telegram orqali yuborish
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => { setRecipient(e.target.value); setResult(null) }}
            placeholder="@username yoki Telegram ID"
            className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={sendTelegram}
            disabled={sending}
            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {sending ? 'Yuborilmoqda...' : '✈️ Telegramga yuborish'}
          </button>
          {result && (
            <p className={`text-sm ${result.ok ? 'text-green-600' : 'text-red-600'}`}>
              {result.message}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
