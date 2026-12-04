import { NavLink } from 'react-router-dom'
import { Heart, LayoutDashboard, PlaySquare, Settings, Sparkles, Users, RadioTower, Clock } from 'lucide-react'

const navigation = [
  { to: '/', label: 'ダッシュボード', icon: LayoutDashboard, end: true },
  { to: '/vtubers', label: 'VTuber一覧', icon: Users },
  { to: '/favorites', label: 'お気に入り', icon: Heart },
  { to: '/videos', label: '動画・配信', icon: PlaySquare },
  { to: '/watch-later', label: 'あとでみる', icon: Clock },
  { to: '/streams', label: '配信監視', icon: RadioTower },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand">
        <span className="brand-mark"><Sparkles size={20} /></span>
        <span className="brand-name">V-Portal</span>
      </NavLink>
      <div className="sidebar-section-label">MENU</div>
      <nav className="sidebar-nav" aria-label="メインメニュー">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/settings" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          <Settings size={18} strokeWidth={1.8} /><span>設定</span>
        </NavLink>
        <div className="sidebar-caption">YOUR PERSONAL VTUBER SPACE</div>
      </div>
    </aside>
  )
}
