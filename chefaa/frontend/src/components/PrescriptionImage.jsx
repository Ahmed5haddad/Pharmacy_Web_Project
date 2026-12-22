import { useEffect, useState } from 'react'
import { api } from '../api/index.js'

export default function PrescriptionImage({ orderId, imageId }) {
    const [url, setUrl] = useState('')
    const [failed, setFailed] = useState(false)
    const [large, setLarge] = useState(false)

    useEffect(() => {
        let ignore = false
        let created = ''
        api.getPrescriptionImage(orderId, imageId)
            .then((blob) => {
                if (ignore) return
                created = URL.createObjectURL(blob)
                setUrl(created)
            })
            .catch(() => { if (!ignore) setFailed(true) })
        return () => {
            ignore = true
            if (created) URL.revokeObjectURL(created)
        }
    }, [orderId, imageId])

    if (failed) return <p role="alert" className="mt-2 text-sm text-red-700">تعذر تحميل صورة الروشتة، حدّث الصفحة.</p>
    if (!url) return <p className="mt-2 text-sm text-slate-500">جاري تحميل صورة الروشتة…</p>
    return (
        <button type="button" className="mt-2 block" onClick={() => setLarge(!large)}>
            <img src={url} alt={`روشتة الطلب ${orderId}`} className={`rounded-md border border-slate-300 ${large ? 'max-w-full' : 'max-h-48'}`} />
        </button>
    )
}