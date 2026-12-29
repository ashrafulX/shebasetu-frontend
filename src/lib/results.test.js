import { expect, test } from 'vitest'
import { normalRange, outside } from './results'

test('a value is marked only when it is outside the range', () => {
  const range = { low: 3.9, high: 6.1 }
  expect(['3.8', '3.9', '6.1', '6.2', '', 'abc'].map((v) => outside(range, v))).toEqual(['LOW', null, null, 'HIGH', null, null])
  expect(outside({ high: 200 }, '0')).toBe(null)
  expect(outside({}, '5')).toBe(null)
})

test('the range is readable when one side is missing', () => {
  expect([{ low: 0, high: 5 }, { low: 40 }, { high: 200 }, {}].map(normalRange)).toEqual(['0 – 5', '40 or more', '200 or less', '—'])
})
