import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
import VtuberListPage from './features/vtubers/pages/VtuberListPage.jsx'
import VtuberYouTubePage from './features/social/pages/VtuberYouTubePage.jsx'
import VtuberXPage from './features/social/pages/VtuberXPage.jsx'
import PlaceholderPage from './features/shared/pages/PlaceholderPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="vtubers" element={<VtuberListPage />} />
        <Route path="favorites" element={<VtuberListPage favoritesOnly />} />
        <Route path="vtubers/:id/youtube" element={<VtuberYouTubePage />} />
        <Route path="vtubers/:id/x" element={<VtuberXPage />} />
        <Route path="videos" element={<PlaceholderPage eyebrow="LIBRARY" title="動画・配信" description="VTuberごとのYouTubeページから動画や配信アーカイブを閲覧できます。" icon="play" />} />
        <Route path="settings" element={<PlaceholderPage eyebrow="PREFERENCES" title="設定" description="表示やアプリケーションの設定をここに追加していきます。" icon="settings" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
