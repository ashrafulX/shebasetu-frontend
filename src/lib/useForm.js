import { useState } from 'react'

/** Form values, one request at a time, and the server's message next to the right field. */
export function useForm(initial, submit) {
  const [values, setValues] = useState(initial)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const fieldErrors = error?.errors || {}
  const field = (name) => ({
    name,
    value: values[name],
    error: [fieldErrors[name]].flat()[0], // a list of messages, or one message
    onChange: (event) => setValues((v) => ({ ...v, [name]: event.target.value })),
  })

  async function onSubmit(event) {
    event.preventDefault()
    if (busy) return
    const button = event.nativeEvent.submitter?.value
    setBusy(true)
    setError(null)
    try {
      await submit(values, button)
    } catch (problem) {
      setError(problem)
    } finally {
      setBusy(false)
    }
  }

  // Shown above the form only when no field on it explains the problem.
  const shownInField = Object.keys(fieldErrors).some((name) => name in values)
  return { field, busy, onSubmit, setValues, code: error?.code, message: error && !shownInField ? error.message : null }
}
