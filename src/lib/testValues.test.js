import { expect, test } from 'vitest'
import { fromRows, toRows } from './testValues'

test('values go to the form and back unchanged', () => {
  const parameters = [{ name: 'Glucose', unit: 'mmol/L', low: 3.9, high: 6.1 }, { name: 'Group', unit: '', low: null, high: null }, { name: 'X', unit: '', low: 0, high: null }]
  expect(fromRows(toRows(parameters))).toEqual({ parameters, error: null })
})

test('mistakes are explained', () => {
  const row = (name, low = '', high = '') => ({ name, unit: '', low, high })
  expect(fromRows([row(' ')]).error).toContain('name')
  expect(fromRows([row('WBC'), row('wbc ')]).error).toContain('twice')
  expect(fromRows([row('WBC', '11', '4')]).error).toContain('lowest')
})
