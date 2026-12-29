import { expect, test } from 'vitest'
import { age, formatMoney, formatTime, minutesUntil } from './format'

test('age counts only full years and months', () => {
  expect(age('1990-12-30', '2026-12-29')).toBe('35 years')
  expect(age('1990-12-29', '2026-12-29')).toBe('36 years')
  expect(age('2026-11-30', '2026-12-29')).toBe('0 months')
  expect(age('2025-06-01', '2026-12-29')).toBe('18 months')
})

test('time is shown in 12 hours', () => {
  expect([formatTime('00:00:00'), formatTime('12:30'), formatTime('16:05')]).toEqual(['12:00 AM', '12:30 PM', '4:05 PM'])
})

test('money shows the minus before the sign', () => {
  expect(['1050.00', -50, '0.50', null].map(formatMoney)).toEqual(['৳1,050', '−৳50', '৳0.5', '৳0'])
})

test('minutes until a time use the clock of the hospital', () => {
  const now = new Date('2026-12-29T11:15:00Z') // 5:15 PM in Dhaka
  expect(minutesUntil('17:40', now)).toBe(25)
  expect(minutesUntil('17:00', now)).toBe(-15)
})
