import { expect, test } from 'vitest'
import { moneyKeys } from './moneyKey'

test('a retry keeps its key and a changed amount gets a new one', () => {
  const key = moneyKeys()
  const first = key({ amount: '100', method: 'CASH' })
  expect(first).toHaveLength(32)
  expect(key({ amount: '100', method: 'CASH' })).toBe(first)
  expect(key({ amount: '200', method: 'CASH' })).not.toBe(first)
  expect(moneyKeys()({ amount: '100', method: 'CASH' })).not.toBe(first)
})
