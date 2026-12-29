import { beforeEach, expect, test, vi } from 'vitest'
import { expireAll, forgetAll, isFresh, load, put, read, refresh, subscribe } from './cache'

const later = () => {
  let done, fail
  const promise = new Promise((resolve, reject) => ([done, fail] = [resolve, reject]))
  return { promise, done, fail }
}

beforeEach(forgetAll)

test('two askers of one address share one request', async () => {
  const fetcher = vi.fn(async () => 'x')
  await Promise.all([load('/a/', fetcher), load('/a/', fetcher)])
  expect(fetcher).toHaveBeenCalledTimes(1)
  expect(read('/a/').data).toBe('x')
  expect(isFresh('/a/', 1000)).toBe(true)
})

test('an answer from before a change never replaces the one from after it', async () => {
  subscribe('/a/', () => {})
  const before = later()
  const after = later()
  const first = load('/a/', () => before.promise)
  expireAll()
  const second = load('/a/', () => after.promise)
  after.done('new')
  await second
  before.done('old')
  await first
  expect(read('/a/').data).toBe('new')
})

test('an answer that was on its way during a change is shown but not trusted', async () => {
  subscribe('/a/', () => {})
  const slow = later()
  const request = load('/a/', () => slow.promise)
  expireAll()
  slow.done('x')
  await request
  expect(read('/a/').data).toBe('x')
  expect(isFresh('/a/', 1000)).toBe(false)
})

test('a change drops hidden answers and keeps the ones on screen', async () => {
  await load('/hidden/', async () => 1)
  await load('/shown/', async () => 1)
  const leave = subscribe('/shown/', () => {})
  expireAll()
  expect(read('/hidden/').data).toBe(null)
  expect(read('/shown/').data).toBe(1)
  leave()
  expect(read('/shown/').data).toBe(null)
})

test('a failed repeat keeps the last answer and marks it old', async () => {
  await load('/a/', async () => 1)
  await load('/a/', async () => { throw new Error('no internet') })
  expect(read('/a/')).toMatchObject({ data: 1, stale: true, error: null })
})

test('refresh asks again only for matching answers on screen', async () => {
  const shown = vi.fn(async () => 1)
  const other = vi.fn(async () => 1)
  subscribe('/n/1/', () => {})
  subscribe('/x/', () => {})
  await load('/n/1/', shown)
  await load('/x/', other)
  refresh('/n/')
  expect([shown.mock.calls.length, other.mock.calls.length]).toEqual([2, 1])
})

test('a late answer for the previous person is not kept after signing out', async () => {
  const slow = later()
  const request = load('/patients/', () => slow.promise)
  forgetAll()
  slow.done('private')
  await request
  expect(read('/patients/').data).toBe(null)
})

test('a row from a list never replaces a newer answer or one from before a change', async () => {
  put('/a/1/', 'row', 5)
  expect(read('/a/1/').data).toBe('row')
  put('/a/1/', 'older', 4)
  expect(read('/a/1/').data).toBe('row')
  subscribe('/a/1/', () => {})
  expireAll()
  put('/a/1/', 'late', 9)
  expect(read('/a/1/').data).toBe('row')
})
