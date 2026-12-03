import { Search } from 'lucide-react'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/': 'ダッシュボード',
  '/vtubers': 'VTuber一覧',
  '/favorites': 'お気に入り',
  '/videos': '動画・配信',
  '/streams': '配信監視',
  '/settings': '設定',
}

export default function Topbar() {
  const { pathname } = useLocation()
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>V-PORTAL</span><span className="breadcrumb-divider">/</span>
        <strong>{pageTitles[pathname] || 'V-Portal'}</strong>
      </div>
      <div className="topbar-actions">
        <span className="topbar-status"><span /> PERSONAL SPACE</span>
        <button className="icon-button" type="button" aria-label="検索機能は準備中です" title="検索機能は準備中です"><Search size={18} /></button>
      </div>
    </header>
  )
}
