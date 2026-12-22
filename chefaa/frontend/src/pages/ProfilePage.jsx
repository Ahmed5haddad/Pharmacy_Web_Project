import { useCallback } from 'react'
import { api } from '../api/index.js'
import { useLoad } from '../components/useLoad.js'
import { Badge, Card, LoadState, PageTitle } from '../components/ui.jsx'
import { date } from '../utils/format.js'

function ProfilePage() {
  const load = useCallback(() => api.getProfile(), [])
  const { data, error, loading, reload } = useLoad(load)

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle>Profile</PageTitle>
      <LoadState loading={loading} error={error} data={data} onRetry={reload} />
      {data && (
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-14 items-center justify-center rounded-full bg-brand text-2xl text-white">{data.fullName?.charAt(0).toUpperCase()}</div>
            <div><h2 className="text-lg font-semibold">{data.fullName}</h2><Badge className="bg-brand-light text-brand-dark">{data.role}</Badge></div>
          </div>
          <dl className="divide-y divide-slate-100 text-sm">
            {[['Email', data.email], ['Phone', data.phoneNumber || 'Not provided'], ['Member since', date(data.createdAt)]].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2"><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
        </Card>
      )}
    </div>
  )
}

export default ProfilePage
