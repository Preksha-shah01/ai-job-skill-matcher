import { Outlet } from 'react-router'
import Navbar from '../components/Navbar'

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">

      <Navbar />

      <div className="flex flex-1 flex-col">
        <Outlet />
      </div>

    </div>
  )
}

export default MainLayout