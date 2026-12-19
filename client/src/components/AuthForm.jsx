import { useState } from 'react'
import { Link } from 'react-router'

export default function AuthForm({ register = false, onSubmit }) {
  const [fields, setFields] = useState({ name: '', email: '', password: '', confirm: '' })
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const { name, email, password, confirm } = fields
    if (register && !name.trim()) return setError('Enter your full name.')
    if (register && password !== confirm) return setError('Passwords must match.')
    if (!onSubmit) return setError('Preview only. Sign-in is unavailable.')
    setBusy(true)
    setError('')
    try {
      await onSubmit(register ? { name: name.trim(), email, password } : { email, password })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function field(key, label, type, autoComplete, maxLength) {
    return <div>
      <label htmlFor={key}>{label}</label>
      <input className="field" id={key} type={type} autoComplete={autoComplete}
        required maxLength={maxLength} minLength={register && ['password', 'confirm'].includes(key) ? 12 : 1}
        value={fields[key]} onChange={event => {
          setFields({ ...fields, [key]: event.target.value })
          setError('')
        }} />
    </div>
  }

  const mode = visible ? 'text' : 'password'
  return <main className="grid flex-1 place-items-center p-4">
    <form className="panel w-full max-w-md space-y-5" onSubmit={submit}>
      <h1 className="text-3xl font-bold">{register ? 'Create your account' : 'Welcome back'}</h1>
      {register && field('name', 'Full name', 'text', 'name', 100)}
      {field('email', 'Email address', 'email', 'email', 254)}
      {field('password', register ? 'Password (12–128 characters)' : 'Password', mode, register ? 'new-password' : 'current-password', 128)}
      {register && field('confirm', 'Confirm password', mode, 'new-password', 128)}
      <label className="flex gap-2"><input type="checkbox" checked={visible}
        onChange={event => setVisible(event.target.checked)} />Show password{register && 's'}</label>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      <button className="primary w-full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      <Link className="block text-center text-blue-400" to={register ? '/login' : '/register'}>
        {register ? 'Already registered? Sign in' : 'New here? Create an account'}
      </Link>
    </form>
  </main>
}
