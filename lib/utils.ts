import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = 'UZS') {
  return new Intl.NumberFormat('uz-UZ', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getOrderStatusLabel(status: string) {
  const labels: Record<string, string> = {
    new: 'Yangi',
    measured: 'O\'lchov olindi',
    in_production: 'Ishlab chiqarishda',
    painting: 'Bo\'yoqda',
    ready: 'Tayyor',
    delivered: 'Yetkazildi',
    completed: 'Yakunlandi',
    cancelled: 'Bekor qilindi',
  }
  return labels[status] ?? status
}

export function getOrderStatusColor(status: string) {
  const colors: Record<string, string> = {
    new: 'bg-blue-100 text-blue-800',
    measured: 'bg-yellow-100 text-yellow-800',
    in_production: 'bg-orange-100 text-orange-800',
    painting: 'bg-purple-100 text-purple-800',
    ready: 'bg-green-100 text-green-800',
    delivered: 'bg-teal-100 text-teal-800',
    completed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-800'
}

export function getRoleLabel(role: string) {
  const labels: Record<string, string> = {
    admin: 'Admin',
    manager: 'Menejer',
    master: 'Usta',
    warehouse_manager: 'Ombor mudiri',
    accountant: 'Hisobchi',
  }
  return labels[role] ?? role
}
