import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
import VtuberListPage from './features/vtubers/pages/VtuberListPage.jsx'
import PlaceholderPage from './features/shared/pages/PlaceholderPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="vtubers" element={<VtuberListPage />} />
        <Route path="favorites" element={<VtuberListPage favoritesOnly />} />
        <Route path="videos" element={<PlaceholderPage eyebrow="LIBRARY" title="動画・配信" description="VTuberの動画や配信アーカイブをまとめて閲覧する機能を準備しています。" icon="play" />} />
        <Route path="settings" element={<PlaceholderPage eyebrow="PREFERENCES" title="設定" description="表示やアプリケーションの設定をここに追加していきます。" icon="settings" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
