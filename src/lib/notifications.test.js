import { expect, test } from 'vitest'
import { newestAfter } from './notifications'

const items = [
  { id: 9, read_at: null },
  { id: 8, read_at: null },
  { id: 7, read_at: 'x' },
]

test('only a new and unread notification pops up', () => {
  expect(newestAfter(items, 7).id).toBe(9)
  expect(newestAfter(items, 9)).toBeUndefined()
  expect(newestAfter([{ id: 10, read_at: 'x' }], 9)).toBeUndefined()
  expect(newestAfter([], 0)).toBeUndefined()
})
