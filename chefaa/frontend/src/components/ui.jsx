import { STATUS_LABEL } from '../utils/status.js'

const COLORS = {
  PendingApproval: 'bg-warning-light text-warning',
  Confirmed: 'bg-sky-100 text-sky-800',
  OutForDelivery: 'bg-indigo-100 text-indigo-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-slate-200 text-slate-700',
}

export const Badge = ({ className = '', children }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>
)
export const StatusBadge = ({ status }) => <Badge className={COLORS[status]}>{STATUS_LABEL[status]}</Badge>

const BUTTONS = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  danger: 'bg-danger text-white hover:bg-red-800',
  ghost: 'border border-slate-300 bg-white hover:bg-slate-100',
}
export const buttonClass = (variant = 'primary') =>
  `inline-block rounded-md px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${BUTTONS[variant]}`
export const Button = ({ variant, className = '', ...props }) => (
  <button type="button" className={`${buttonClass(variant)} ${className}`} {...props} />
)

export const Card = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>{children}</div>
)

export const Alert = ({ children }) =>
  children ? <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-danger">{children}</p> : null

export const Field = ({ label, ...props }) => (
  <label className="block text-sm font-medium">
    {label}
    <input className="field mt-1 font-normal" {...props} />
  </label>
)

export function LoadState({ loading, error, data, onRetry }) {
  if (error) return (
    <Card className="text-center">
      <Alert>{error}</Alert>
      <Button onClick={onRetry}>Retry</Button>
    </Card>
  )
  if (loading && !data) return <p role="status" className="py-8 text-center text-slate-500">Loading…</p>
  return null
}

export const PageTitle = ({ children }) => <h1 className="mb-4 text-2xl font-bold">{children}</h1>
