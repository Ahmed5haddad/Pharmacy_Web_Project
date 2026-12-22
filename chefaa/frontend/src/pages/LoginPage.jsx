import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Alert, Button, Card, Field, PageTitle } from '../components/ui.jsx'

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const redirectTo = useLocation().state?.from?.pathname || '/'
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.login(form)
      login(res.token)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageTitle>Welcome back</PageTitle>
      <Card>
        <Alert>{error}</Alert>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Field label="Email" type="email" name="email" value={form.email} onChange={handleChange} required />
          <Field label="Password" type="password" name="password" value={form.password} onChange={handleChange} required />
          <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</Button>
        </form>
        <p className="mt-3 text-center text-sm">New here? <Link to="/register" className="text-brand underline">Create an account</Link></p>
      </Card>
    </div>
  )
}

export default LoginPage
