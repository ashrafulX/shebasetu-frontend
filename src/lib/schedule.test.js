import { expect, test } from 'vitest'
import { sittingDates } from './schedule'

test('lists only the weekdays the doctor sits, today and the last allowed day included', () => {
  // 29 Dec 2026 is a Tuesday (weekday 1); 28 Jan 2027 is a Thursday, 30 days later.
  expect(sittingDates([{ weekday: 1 }], '2026-12-29')).toEqual(['2026-12-29', '2027-01-05', '2027-01-12', '2027-01-19', '2027-01-26'])
  expect(sittingDates([{ weekday: 3 }], '2026-12-29').at(-1)).toBe('2027-01-28')
  expect(sittingDates([{ weekday: 6 }], '2026-12-29')[0]).toBe('2027-01-03')
  expect(sittingDates([], '2026-12-29')).toEqual([])
})
