import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-column">
        <Topbar />
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span>V-Portal</span><span>Personal VTuber Portal</span></footer>
      </div>
    </div>
  )
}
