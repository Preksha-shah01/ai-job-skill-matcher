import { Link, NavLink } from 'react-router'

function Navbar() {

  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'font-semibold text-blue-400'
      : 'text-slate-300 hover:text-blue-400'

  return (
    <nav className="flex items-center justify-between bg-slate-900 px-8 py-4 text-white">

      <Link to="/" className="text-xl font-bold text-blue-400">
        SkillMatcher AI
      </Link>

      <div className="flex items-center gap-6">

        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>

        <NavLink to="/login" className={navLinkClass}>
          Login
        </NavLink>

        <NavLink to="/register" className={navLinkClass}>
          Register
        </NavLink>

        <NavLink to="/dashboard" className={navLinkClass}>
            Dashboard
        </NavLink>

      </div>

    </nav>
  )
}

export default Navbar