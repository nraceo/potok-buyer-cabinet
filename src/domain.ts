export type Item = {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: string
}
export type Order = {
  items: Item[]
  totalCount: number
  processedCount: number
  totalKopecks: number
  paymentStatus: string
}
export type RowState = 'matched' | 'pending' | 'excluded' | 'queued'
export type Row = Omit<Item, 'status'> & { status: RowState }
export type Filter = 'all' | 'matched' | 'other'

export const steps = ['Принята', 'Подбор', 'Согласование', 'Сборка', 'Отгружена'] as const
export const scenarios = {
  received: { name: 'Заявка принята', step: 0, payment: 'none' },
  matching: { name: 'Подбор товаров', step: 1, payment: 'source' },
  review: { name: 'Согласование состава', step: 2, payment: 'source' },
  approved: { name: 'Состав согласован', step: 2, payment: 'unpaid' },
  packing: { name: 'Сборка заказа', step: 3, payment: 'paid' },
  shipped: { name: 'Заказ отгружен', step: 4, payment: 'paid' },
} as const
export type Scenario = keyof typeof scenarios
export type Payment = 'none' | 'unpaid' | 'paid'

// Reject contradictory fixtures before presenting an amount next to a real download.
export function checkOrder(order: Order) {
  const { items, totalCount, totalKopecks, processedCount } = order
  const matched = items.filter(item => item.status === 'matched')
  if (items.length !== totalCount || new Set(items.map(i => i.id)).size !== totalCount ||
      matched.length !== processedCount) throw new Error('Не совпадает состав заявки')
  if (!['unpaid', 'paid'].includes(order.paymentStatus)) throw new Error('Неизвестный статус оплаты')
  for (const item of items) {
    const { quantity, unitPriceKopecks: price, lineTotalKopecks: sum, supplierName, status } = item
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('Проверьте количество')
    if (status === 'pending') {
      if (price !== null || sum !== null || supplierName !== null) throw new Error('Неполное предложение')
    } else if (status !== 'matched' || !supplierName || price === null || price < 0 ||
               !Number.isSafeInteger(price) || !Number.isSafeInteger(sum) || price * quantity !== sum) {
      throw new Error('Проверьте цену и сумму по строке ' + item.id)
    }
  }
  if (subtotal(items) !== totalKopecks) throw new Error('Сумма заявки не сходится')
}

export function subtotal(items: Item[]) {
  return items.reduce((total, item) => item.status === 'matched' && item.lineTotalKopecks !== null
    ? total + item.lineTotalKopecks : total, 0)
}

// Later snapshots describe the same nine lines. No invented tenth price or replacement PDF.
export function snapshot(order: Order, scenario: Scenario) {
  const { step, payment } = scenarios[scenario]
  const paymentState: Payment = payment === 'source'
    ? (order.paymentStatus === 'paid' ? 'paid' : 'unpaid') : payment
  const rows = order.items.map((item): Row => {
    if (scenario === 'received') {
      return { ...item, status: 'queued', supplierName: null, supplierSku: null,
        unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null }
    }
    if (item.status === 'matched') return { ...item, status: 'matched' }
    return { ...item, status: scenario === 'matching' ? 'pending' : 'excluded' }
  })
  const matched = rows.filter(row => row.status === 'matched').length
  return { rows, matched, other: rows.length - matched, total: subtotal(rows), paymentState, step }
}

export function findRows(rows: Row[], group: Filter, query: string) {
  const normalize = (s: string) => s.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, '')
  const needle = normalize(query)
  return rows.filter(item => {
    const included = group === 'all' || (group === 'matched') === (item.status === 'matched')
    return included && [item.clientName, item.supplierName, item.supplierSku]
      .some(field => field && normalize(field).includes(needle))
  })
}

const amountFormat = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2 })
export function money(kopecks: number) {
  const rubles = amountFormat.format(kopecks / 100).replace(/,00$/, '').replace(/^(\d)(\d{3})(?=,|$)/, '$1 $2')
  return rubles + ' ₽'
}

export function shipping(eta: string | null) {
  return eta?.replace(/(\d+)-(\d+)/g, '$1–$2').replace(/ рабочих (дня|дней) после оплаты/, ' раб. дн.') ?? null
}
