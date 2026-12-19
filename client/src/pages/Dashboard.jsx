import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'

export default function Dashboard({ user }) {
  const [jobs, setJobs] = useState(null)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('all')
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    api('jobs').then(rows => { if (active) setJobs(rows) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [revision])

  async function update(method, id, data) {
    setBusy(true)
    setError('')
    try {
      await api(id ? 'jobs/' + id : 'jobs', method, data)
      setEditing(null)
      setRevision(n => n + 1)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  function save(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.target))
    data.skills = data.skills.split(',').map(s => s.trim()).filter(Boolean)
    update(editing.id ? 'PUT' : 'POST', editing.id, data)
  }

  const rows = (jobs || []).filter(job =>
    (scope === 'all' || (scope === 'mine' ? !job.sample : job.sample)) &&
    [job.title, job.company, job.location, job.status, ...job.skills].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const gaps = new Map()
  for (const job of rows) for (const skill of job.missing) gaps.set(skill, (gaps.get(skill) || 0) + 1)
  const [priority] = [...gaps].sort((a,b) => b[1] - a[1])
  const stats = [['Your skills', user.skills.length], ['Roles shown', rows.length],
    ['Best match', rows.length ? rows[0].score + '%' : '—'], ['Distinct gaps', gaps.size]]

  return <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-9 wrap-anywhere">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
      <button className="primary" onClick={() => setEditing({})}>Add job</button>
    </header>
    {!user.skills.length && <Link className="block text-blue-300" to="/profile">Add your skills or import a résumé to get matches →</Link>}
    {editing && <form key={editing.id || 'new'} className="panel space-y-4" onSubmit={save}>
      <h2 className="text-xl font-bold">{editing.id ? 'Edit job' : 'New private job'}</h2>
      {['Title','Company','Location','Skills'].map(label => {
        const key = label.toLowerCase()
        return <label className="block" key={key}>{label}{key === 'skills' && ' (comma-separated)'}
          <input className="field" required name={key} maxLength={key === 'skills' ? 2000 : 100}
            defaultValue={key === 'skills' ? editing.skills?.join(', ') : editing[key]} />
        </label>
      })}
      <label className="block">Application status
        <select name="status" className="field" defaultValue={editing.status || 'Saved'}>
          {['Saved', 'Applied', 'Interview', 'Offer', 'Closed'].map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <button className="primary mr-5" disabled={busy}>Save job</button>
      <button type="button" onClick={() => setEditing(null)}>Cancel</button>
    </form>}
    {error && <p role="alert" className="text-rose-300">{error} <button onClick={() => window.location.reload()}>Reload</button></p>}
    {!jobs && !error && <p role="status">Finding matches…</p>}
    {jobs && <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => <div key={label} className="panel">
          <p className="text-sm text-slate-300">{label}</p><strong className="mt-2 block text-3xl text-blue-400">{value}</strong>
        </div>)}
      </div>
      <h2 className="text-2xl font-bold">Job matches</h2>
      <p className="text-slate-300">Ranked by the percentage of required skills you have. Sample roles are fictional.</p>
      <div className="flex flex-wrap gap-3">
        <input className="field min-w-0 flex-1 basis-64" aria-label="Search jobs" placeholder="Search roles, skills or locations" value={query} onChange={e => setQuery(e.target.value)} />
        <select className="field sm:w-auto" aria-label="Job source" value={scope} onChange={e => setScope(e.target.value)}>
          <option value="all">All roles</option><option value="mine">My jobs</option><option value="sample">Examples</option>
        </select>
      </div>
      {priority && <aside className="rounded-xl border border-blue-900 bg-blue-950/50 p-4">
        Learning focus · <strong>{priority[0]}</strong> is missing for {priority[1]} of {rows.length} visible roles. Try a small project using it and add it to your profile once you’re comfortable.
      </aside>}
      {!rows.length && <p>No roles found. Change your filters or add a job.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map(job => <article className="panel min-w-0 space-y-3" key={job.id}>
          <div className="flex justify-between gap-3">
            <h3 className="text-xl font-bold">{job.title}</h3><strong className="text-2xl text-blue-400">{job.score}%</strong>
          </div>
          <p className="text-slate-400">{job.company} · {job.location} · {job.sample ? 'Sample' : job.status}</p>
          <p className="text-emerald-300">Matched ({job.matched.length}/{job.matched.length + job.missing.length}) · {job.matched.join(', ') || 'None yet'}</p>
          <p className="text-amber-200">Missing · {job.missing.join(', ') || 'None'}</p>
          {!job.sample && <div className="flex gap-5">
            <button className="text-blue-300" onClick={() => { setEditing(job); window.scrollTo(0,0) }}>Edit</button>
            <button disabled={busy} className="text-rose-300" onClick={() => {
              if (window.confirm('Delete ' + job.title + '?')) update('DELETE', job.id)
            }}>Delete</button>
          </div>}
        </article>)}
      </div>
    </>}
  </main>
}
