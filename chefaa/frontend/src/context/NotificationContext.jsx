import { createContext, useCallback, useContext, useReducer, useRef } from 'react'

const NotificationContext = createContext(null)

function reducer(list, action) {
  if (action.type === 'add') return [...list, action.toast]
  return list.filter((t) => t.id !== action.id)
}

export function NotificationProvider({ children }) {
  const [toasts, dispatch] = useReducer(reducer, [])
  const nextId = useRef(0)

  const notify = useCallback((message, type = 'success') => {
    const id = ++nextId.current
    dispatch({ type: 'add', toast: { id, message, type } })
    setTimeout(() => dispatch({ type: 'remove', id }), 4000)
  }, [])

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-72 flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`flex items-start justify-between gap-2 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${t.type === 'error' ? 'bg-danger' : 'bg-success'}`}>
            <span>{t.message}</span>
            <button aria-label="Dismiss" onClick={() => dispatch({ type: 'remove', id: t.id })}>×</button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  )
}

export const useNotify = () => useContext(NotificationContext)
