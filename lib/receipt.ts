import { jsPDF } from 'jspdf'

export interface ReceiptOrder {
  orderNumber: string
  createdAt?: string | Date
  customer?: { name?: string; phone?: string } | null
  doorType: string
  material: string
  color: string
  width: number
  height: number
  quantity: number
  price: number
  totalPrice: number
  advancePayment: number
  remainingDebt: number
}

// Standart PDF shriftlar uz-UZ Intl chiqaradigan maxsus probellarni qo'llamaydi,
// shuning uchun oddiy probel bilan formatlaymiz
function money(n: number) {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} UZS`
}

function dateTime(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function buildReceiptPdf(order: ReceiptOrder): Buffer {
  const width = 80
  const doc = new jsPDF({ unit: 'mm', format: [width, 120] })
  const center = width / 2
  const left = 6
  const right = width - 6
  let y = 12

  const line = () => {
    doc.setLineDashPattern([1, 1], 0)
    doc.line(left, y, right, y)
    doc.setLineDashPattern([], 0)
    y += 5
  }

  const row = (label: string, value: string) => {
    doc.text(label, left, y)
    doc.text(value, right, y, { align: 'right' })
    y += 5
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.text('AKFA ESHIKLAR', center, y, { align: 'center' })
  y += 6
  doc.setFontSize(10)
  doc.text('SAVDO CHEKI', center, y, { align: 'center' })
  y += 5

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  line()
  row('Chek raqami:', order.orderNumber)
  row('Sana:', dateTime(order.createdAt ? new Date(order.createdAt) : new Date()))
  if (order.customer?.name) row('Mijoz:', order.customer.name)
  if (order.customer?.phone) row('Telefon:', order.customer.phone)
  line()

  row('Mahsulot:', order.doorType)
  row('Material / Rang:', `${order.material} / ${order.color}`)
  row("O'lcham:", `${order.width} x ${order.height} sm`)
  row('Miqdor:', `${order.quantity} dona`)
  row('Narx (dona):', money(order.price))
  line()

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  row('JAMI:', money(order.totalPrice))
  doc.setFontSize(9)
  doc.setTextColor(0, 120, 0)
  row("To'landi (avans):", money(order.advancePayment))
  if (order.remainingDebt > 0) {
    doc.setTextColor(180, 0, 0)
    row('QOLGAN QARZ:', money(order.remainingDebt))
  } else {
    doc.setTextColor(0, 120, 0)
    row("QARZ:", "To'liq to'langan")
  }
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'normal')
  line()

  doc.setFontSize(9)
  doc.text('Xaridingiz uchun rahmat!', center, y, { align: 'center' })

  return Buffer.from(doc.output('arraybuffer'))
}

export function receiptCaption(order: ReceiptOrder) {
  const lines = [
    `AKFA ESHIKLAR — Savdo cheki ${order.orderNumber}`,
    order.customer?.name ? `Mijoz: ${order.customer.name}` : null,
    `Jami: ${money(order.totalPrice)}`,
    `To'landi (avans): ${money(order.advancePayment)}`,
    order.remainingDebt > 0
      ? `Qolgan qarz: ${money(order.remainingDebt)}`
      : `Qarz yo'q — to'liq to'langan`,
  ]
  return lines.filter(Boolean).join('\n')
}
