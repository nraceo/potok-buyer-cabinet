import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import order from '../src/data/order.json' with { type: 'json' }
import { checkOrder, findRows, money, scenarios, snapshot, subtotal } from '../src/domain.ts'

test('Matching reproduces the source order, including all ten names and nine priced lines', () => {
  checkOrder(order)
  const current = snapshot(order, 'matching')
  assert.deepEqual(current.rows, order.items)
  assert.equal(current.total, 13178600)
  assert.equal(current.matched, 9)
  assert.equal(current.other, 1)
  assert.equal(current.paymentState, 'unpaid')
  assert.equal(subtotal(current.rows.slice(0, 9)), current.total)
})

test('Unpriced is distinct from a quoted price of zero', () => {
  const { rows } = snapshot(order, 'matching')
  const [unquoted] = findRows(rows, 'other', '')
  assert.equal(unquoted.id, 10)
  assert.equal(unquoted.quantity, 4)
  assert.equal(unquoted.unitPriceKopecks, null)
  assert.equal(unquoted.lineTotalKopecks, null)
  assert.equal(unquoted.shippingEta, null)
  assert.equal(findRows(rows, 'matched', '').length, 9)
  assert.equal(money(0), '0 ₽')
})

test('An incoming order does not expose a future quote or future line prices', () => {
  const initial = snapshot(order, 'received')
  assert.equal(initial.paymentState, 'none')
  assert.equal(initial.matched, 0)
  assert.ok(initial.rows.every(r => r.unitPriceKopecks === null && !r.supplierName && !r.shippingEta))
})

test('Approval never implies payment. The nine-item invoice is fixed through shipment', () => {
  assert.equal(snapshot(order, 'approved').paymentState, 'unpaid')
  assert.equal(snapshot(order, 'packing').paymentState, 'paid')
  assert.equal(snapshot(order, 'shipped').step, 4)
  for (const stage of Object.keys(scenarios).slice(2)) {
    const view = snapshot(order, stage)
    assert.equal(view.total, order.totalKopecks)
    assert.equal(view.rows.at(-1).status, 'excluded')
  }
  assert.equal(order.items.at(-1).status, 'pending')
})

test('Both names and the SKU are searchable without case or space sensitivity', () => {
  const { rows } = snapshot(order, 'matching')
  const ids = (q, f = 'all') => findRows(rows, f, q).map(r => r.id)
  assert.deepEqual(ids('нпвх'), [1, 2])
  assert.deepEqual(ids('siniKon'), [1])
  assert.deepEqual(ids('DEMO-008'), [8])
  assert.deepEqual(ids('DN 160/110'), [10])
  assert.deepEqual(ids('тройник', 'matched'), [5])
  assert.deepEqual(ids('тройник', 'other'), [10])
  assert.deepEqual(ids('болт'), [])
})

test('Mismatched prices, missing values, invalid counts and duplicate IDs are rejected', () => {
  for (const change of [
    o => { o.items[1].quantity++ },
    o => { o.items[2].lineTotalKopecks = null },
    o => { o.items[0].id = 2 },
    o => { o.items[9].unitPriceKopecks = 0 },
    o => { o.processedCount = 10 },
    o => { o.totalKopecks++ },
  ]) {
    const copy = structuredClone(order)
    change(copy)
    assert.throws(() => checkOrder(copy))
  }
})

test('Rubles preserve kopecks, with non-breaking digit groups', () => {
  assert.equal(money(13178600), '131 786 ₽')
  assert.equal(money(203800), '2 038 ₽')
  assert.equal(money(26501), '265,01 ₽')
})

test('The link serves the unchanged training invoice for this order', () => {
  const pdf = readFileSync(new URL('../public' + order.invoice.url, import.meta.url))
  assert.equal(order.invoice.number, 'DEMO-' + order.number)
  assert.ok(order.invoice.url.endsWith('/' + order.invoice.filename))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.equal(createHash('sha256').update(pdf).digest('hex'),
    '2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd')
})
