import { useState } from 'react'
import { PageTitle, buttonClass } from '../components/ui.jsx'

export default function BranchesPage() {
    const [area, setArea] = useState('')
    const url = 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(`صيدلية العزبي بالقرب من ${area.trim()}، مصر`)

    return (
        <>
            <PageTitle>Nearest pharmacy</PageTitle>
            <div className="flex gap-2">
                <input className="field flex-1" maxLength={100} placeholder="اكتب منطقتك"
                    value={area} onChange={(e) => setArea(e.target.value)} />
                {area.trim() && (
                    <a className={buttonClass('ghost')} href={url} target="_blank" rel="noreferrer">
                        Search
                    </a>
                )}
            </div>
        </>
    )
}