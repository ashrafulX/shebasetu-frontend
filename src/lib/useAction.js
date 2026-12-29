import { useState } from 'react'

/** Runs one request at a time and keeps its error message. */
export function useAction() {
  const [state, setState] = useState({ busy: false, error: null })
  async function run(task) {
    if (state.busy) return
    setState({ busy: true, error: null })
    try {
      await task()
      setState({ busy: false, error: null })
    } catch (error) {
      setState({ busy: false, error: error.message })
    }
  }
  return { ...state, run }
}
