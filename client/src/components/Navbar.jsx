import { Link, NavLink } from 'react-router'

export default function Navbar({ user, logout }) {
  const style = ({ isActive }) => isActive ? 'font-semibold text-blue-400' : 'text-slate-300 hover:text-blue-400'
  const links = user ? ['Dashboard', 'Profile'] : ['Home', 'Login', 'Register']
  return <nav className="border-b border-slate-800 bg-slate-900">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
      <Link to="/" className="text-xl font-bold text-blue-400">SkillMatcher AI</Link>
      <div className="flex flex-wrap items-center gap-4 text-sm sm:gap-6 sm:text-base">
        {links.map(label => <NavLink key={label} end className={style}
          to={label === 'Home' ? '/' : '/' + label.toLowerCase()}>{label}</NavLink>)}
        {user && <button onClick={logout}>Sign out</button>}
      </div>
    </div>
  </nav>
}
