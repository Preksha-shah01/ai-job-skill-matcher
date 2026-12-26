import { Outlet } from 'react-router'
import Navbar from '../components/Navbar'

export default function MainLayout({ user, logout }) {
  return <div className={user ? 'workspace' : 'public-site'}>
    <Navbar user={user} logout={logout} />
    <div className="content"><Outlet /></div>
  </div>
}
