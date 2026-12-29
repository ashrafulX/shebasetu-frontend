/**
 * One key for one money entry. Trying again with the same values reuses the key, so the server
 * never saves the same payment twice; changed values are a new entry with a new key.
 */
export function moneyKeys() {
  let last = {}
  return (values) => {
    const text = JSON.stringify(values)
    if (last.text !== text) {
      const bytes = crypto.getRandomValues(new Uint8Array(16))
      last = { text, key: Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') }
    }
    return last.key
  }
}
