import { useState } from 'react'
import { api } from '../api/index.js'
import { useNotify } from '../context/NotificationContext.jsx'
import { Button } from './ui.jsx'

export default function InvoiceButton({ orderId }) {
  const notify = useNotify()
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const url = URL.createObjectURL(await api.getInvoice(orderId))
      const a = document.createElement('a')
      a.href = url
      a.download = `invoice-${orderId}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return <Button variant="ghost" disabled={busy} onClick={download}>{busy ? 'Preparing…' : 'Download invoice'}</Button>
}
