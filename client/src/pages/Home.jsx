import { Link } from 'react-router'

export default function Home() {
  return <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-16 lg:grid-cols-[1.2fr_1fr]">
    <section>
      <p className="mb-5 text-sm font-semibold tracking-widest text-blue-400">SKILL-BASED JOB SEARCH</p>
      <h1 className="text-5xl leading-tight font-bold tracking-tight sm:text-6xl">Find your fit.<br /><span className="text-blue-400">See what’s missing.</span></h1>
      <p className="my-7 max-w-lg text-lg text-slate-300">Compare your skills with roles you’re considering. See which requirements you meet and what to learn next.</p>
      <Link className="primary" to="/register">Build my profile →</Link>
      <Link className="ml-5 text-blue-300" to="/login">Sign in</Link>
    </section>
    <section className="panel shadow-2xl shadow-blue-950/50">
      <p className="text-sm text-slate-400">Example match</p>
      <h2 className="mt-3 text-2xl font-bold">Backend Engineer</h2>
      <div className="mt-8 flex items-end justify-between"><span>3 of 4 skills</span><strong className="text-4xl text-blue-400">75%</strong></div>
      <div className="my-4 h-2 rounded-full bg-slate-700"><div className="h-full w-3/4 rounded-full bg-blue-500" /></div>
      <p className="mt-6 text-emerald-300">Matched · Python, SQL, Git</p>
      <p className="mt-3 text-amber-300">To learn · Docker</p>
    </section>
  </main>
}
