import { useCallback, useEffect, useState } from 'react'

// تحميل بيانات مع loading/error، وبيتجاهل الرد القديم لو الفلتر اتغير
export function useLoad(loader) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let stale = false
    setState((s) => ({ ...s, loading: true, error: null }))
    loader()
      .then((data) => !stale && setState({ data, error: null, loading: false }))
      .catch((e) => !stale && setState({ data: null, error: e.message, loading: false }))
    return () => { stale = true }
  }, [loader, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  return { ...state, reload }
}
