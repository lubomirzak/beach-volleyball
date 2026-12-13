import { paginatePayments } from './payment-pagination'

describe('payment filtering and pagination', () => {
  const payments = [
    { id: 'a', paid: true, amount: 0.1 },
    { id: 'b', paid: false, amount: 5 },
    { id: 'c', paid: true, amount: 0.2 },
    { id: 'd', paid: false, amount: 2.5 },
    { id: 'e', paid: true, amount: 4.7 },
  ]

  it('filters the entire list before paginating and preserves its order', () => {
    const first = paginatePayments(payments, 'paid', 0, 2)
    const second = paginatePayments(payments, 'paid', 1, 2)
    expect(first.rows.map(row => row.id)).toEqual(['a', 'c'])
    expect(second.rows.map(row => row.id)).toEqual(['e'])
    expect(first.totalCount).toBe(3)
    expect(first.totalAmount).toBe(5)
    expect(second.totalAmount).toBe(5)
    expect(paginatePayments(payments, 'unpaid', 0, 10).rows.map(row => row.id))
      .toEqual(['b', 'd'])
    expect(paginatePayments(payments, 'all', 0, 10).totalAmount).toBe(12.5)
    expect(payments.map(row => row.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it('moves to the last valid page after a payment changes status or is deleted', () => {
    const updated = payments.map(row => row.id === 'e' ? { ...row, paid: false } : row)
    const afterPayment = paginatePayments(updated, 'paid', 1, 2)
    expect(afterPayment.pageIndex).toBe(0)
    expect(afterPayment.rows.map(row => row.id)).toEqual(['a', 'c'])
    const afterDelete = paginatePayments(payments.filter(row => row.id !== 'd'), 'unpaid', 1, 1)
    expect(afterDelete.pageIndex).toBe(0)
    expect(afterDelete.rows.map(row => row.id)).toEqual(['b'])
  })

  it('handles an empty filter and recalculates pages when the page size changes', () => {
    const empty = paginatePayments(payments.filter(row => row.paid), 'unpaid', 3, 10)
    expect(empty).toEqual({ rows: [], pageIndex: 0, totalCount: 0, totalAmount: 0 })
    const expanded = paginatePayments(payments, 'all', 2, 10)
    expect(expanded.pageIndex).toBe(0)
    expect(expanded.rows.length).toBe(5)
  })
})
