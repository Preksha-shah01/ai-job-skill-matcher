import { useState } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../api'

export default function Profile({ user, setUser }) {
  const navigate = useNavigate()
  const [skills, setSkills] = useState(user.skills.join(', '))
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function upload(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    if (file.size > 1000000) return setMessage('Choose a file under 1 MB.')
    setBusy(true)
    try {
      const result = await api('resume', 'POST', file)
      setSkills(previous => [...new Set([...previous.split(',').map(s => s.trim()).filter(Boolean), ...result.skills])].join(', '))
      setMessage(result.skills.length ? 'Review the suggested skills before saving.' : 'No known skills found. Add them manually.')
    } catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }
  async function save(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.target))
    data.skills = skills.split(',').map(s => s.trim()).filter(Boolean)
    setBusy(true)
    try {
      setUser(await api('me','PUT',data))
      navigate('/dashboard')
    } catch (err) { setMessage(err.message) }
    finally { setBusy(false) }
  }
  return <main className="mx-auto w-full max-w-2xl px-4 py-10">
    <h1 className="mb-6 text-3xl font-bold">Your profile</h1>
    <form className="panel space-y-5" onSubmit={save}>
      <label className="block">Full name<input className="field" required name="name" maxLength={100} defaultValue={user.name} /></label>
      <label className="block">Import résumé skills (optional)
        <input className="field file:mr-3 file:text-blue-300" type="file" disabled={busy} accept=".pdf,.txt" onChange={upload} />
      </label>
      <p className="text-sm text-slate-400">TXT or text-based PDF, up to 5 pages and 1 MB. The server extracts suggested skills and discards the file.</p>
      <label className="block">Skills, separated by commas
        <textarea className="field" placeholder="Python, SQL, React, Git" value={skills} onChange={e => setSkills(e.target.value)} />
      </label>
      {['Education', 'Experience', 'Interests', 'Preferences'].map(label =>
        <label className="block" key={label}>{label}
          <input className="field" name={label.toLowerCase()} maxLength={500} defaultValue={user[label.toLowerCase()] || ''} />
        </label>)}
      <p role="status" className="text-amber-200">{message}</p>
      <button className="primary" disabled={busy}>{busy ? 'Working…' : 'Save profile'}</button>
    </form>
  </main>
}
