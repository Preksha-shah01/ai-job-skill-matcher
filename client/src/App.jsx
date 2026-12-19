import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { api } from './api'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

export default function App() {
  const [user, setUser] = useState()
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    api('me').then(data => { if (current) setUser(data) })
      .catch(() => { if (current) setError('Could not connect to SkillMatcher. Check the server and refresh.') })
    return () => { current = false }
  }, [])

  async function logout() {
    try {
      await api('logout', 'POST')
      setUser(null)
    } catch {
      setError('Could not sign out. Refresh and try again.')
    }
  }

  const authenticate = path => async data => setUser(await api(path, 'POST', data))
  const dashboard = <Navigate to="/dashboard" replace />
  const login = <Navigate to="/login" replace />
  if (error || user === undefined) return <main className="min-h-screen bg-slate-950 p-10 text-white">{error || 'Loading…'}</main>
  return <Routes>
    <Route path="/" element={<MainLayout user={user} logout={logout} />}>
      <Route index element={user ? dashboard : <Home />} />
      <Route path="login" element={user ? dashboard : <Login onSubmit={authenticate('login')} />} />
      <Route path="register" element={user ? dashboard : <Register onSubmit={authenticate('register')} />} />
      <Route path="dashboard" element={user ? <Dashboard user={user} /> : login} />
      <Route path="profile" element={user ? <Profile user={user} setUser={setUser} /> : login} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
}
