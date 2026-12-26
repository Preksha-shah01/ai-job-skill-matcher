import Landscape from './Landscape'
import { Link, NavLink } from 'react-router'

export default function Navbar({ user, logout }) {
  return <nav className="navigation">
    <Link to="/" className="brand"><img src="/mark.svg" width="35" height="35" alt="" />SkillMatcher</Link>
    {user ? <>
      <div className="links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </div>
      <Landscape />
      <button onClick={logout}>Sign out</button>
    </> : <div className="links">
      <NavLink to="/login">Sign in</NavLink>
      <NavLink className="outline-link" to="/register">Create account</NavLink>
    </div>}
  </nav>
}
