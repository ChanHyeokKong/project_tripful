import { useEffect, useState } from 'react'
import { tripApi } from './tripApi.js'

export function useTripData(path) {
  const [state, setState] = useState({})
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    tripApi(path, { signal: controller.signal })
      .then((data) => setState({ data }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ error: error.message })
      })
    return () => controller.abort()
  }, [path])
  return state
}
