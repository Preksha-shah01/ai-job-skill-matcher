import { Outlet } from 'react-router'
import Navbar from '../components/Navbar'

function MainLayout({ user, logout }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">

      <Navbar user={user} logout={logout} />

      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>

    </div>
  )
}

export default MainLayout
