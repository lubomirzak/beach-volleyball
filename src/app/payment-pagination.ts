export type PaymentFilter = 'all' | 'unpaid' | 'paid'

interface Payment {
  paid: boolean
  amount: number
}

export interface PaymentPage<T> {
  rows: T[]
  pageIndex: number
  totalCount: number
  totalAmount: number
}

// Rows arrive in their sorted order; filter before slicing the requested page.
export function paginatePayments<T extends Payment>(
  rows: readonly T[], filter: PaymentFilter, pageIndex: number, pageSize: number
): PaymentPage<T> {
  const filtered = filter === 'all' ? rows : rows.filter(row => row.paid === (filter === 'paid'))
  const lastPageIndex = Math.max(0, Math.ceil(filtered.length / pageSize) - 1)
  const currentPageIndex = Math.max(0, Math.min(pageIndex, lastPageIndex))
  const start = currentPageIndex * pageSize
  return {
    rows: filtered.slice(start, start + pageSize),
    pageIndex: currentPageIndex,
    totalCount: filtered.length,
    totalAmount: filtered.reduce((cents, row) => cents + Math.round(row.amount * 100), 0) / 100,
  }
}
