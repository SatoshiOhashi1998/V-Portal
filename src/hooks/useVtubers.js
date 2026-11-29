import { useEffect, useState } from 'react'
import { fetchVtubers, getApiErrorMessage } from '../services/api.js'

export function useVtubers() {
  const [vtubers, setVtubers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchVtubers()
      .then((data) => { if (active) setVtubers(data) })
      .catch((requestError) => { if (active) setError(getApiErrorMessage(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return { vtubers, loading, error }
}
