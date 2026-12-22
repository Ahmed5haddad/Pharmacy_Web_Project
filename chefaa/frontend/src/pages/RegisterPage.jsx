import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useNotify } from '../context/NotificationContext.jsx'
import { Alert, Button, Card, Field, PageTitle } from '../components/ui.jsx'

const FIELDS = [
  ['fullName', 'Full name', 'text'], ['email', 'Email', 'email'], ['phoneNumber', 'Phone number', 'tel'],
  ['password', 'Password', 'password'], ['confirmPassword', 'Confirm password', 'password'],
]

function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', email: '', phoneNumber: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const notify = useNotify()
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.')
    setLoading(true)
    try {
      const { confirmPassword, ...body } = form
      await api.register(body)
      notify('Account created. Please log in.')
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageTitle>Create your account</PageTitle>
      <Card>
        <Alert>{error}</Alert>
        <form onSubmit={handleSubmit} className="space-y-3">
          {FIELDS.map(([name, label, type]) => (
            <Field key={name} name={name} label={label} type={type} value={form[name]} onChange={handleChange} required />
          ))}
          <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating...' : 'Register'}</Button>
        </form>
        <p className="mt-3 text-center text-sm">Already have an account? <Link to="/login" className="text-brand underline">Login</Link></p>
      </Card>
    </div>
  )
}

export default RegisterPage
