import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout.jsx'
import DashboardPage from './features/dashboard/pages/DashboardPage.jsx'
import VtuberListPage from './features/vtubers/pages/VtuberListPage.jsx'
import VtuberYouTubePage from './features/social/pages/VtuberYouTubePage.jsx'
import VtuberXPage from './features/social/pages/VtuberXPage.jsx'
import PlaceholderPage from './features/shared/pages/PlaceholderPage.jsx'
import VideosPage from './features/videos/pages/VideosPage.jsx'
import StreamMonitorPage from './features/streams/pages/StreamMonitorPage.jsx'
import WatchLaterPage from './features/watchLater/pages/WatchLaterPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="vtubers" element={<VtuberListPage />} />
        <Route path="favorites" element={<VtuberListPage favoritesOnly />} />
        <Route path="vtubers/:id/youtube" element={<VtuberYouTubePage />} />
        <Route path="vtubers/:id/x" element={<VtuberXPage />} />
        <Route path="videos" element={<VideosPage />} />
        <Route path="watch-later" element={<WatchLaterPage />} />
        <Route path="streams" element={<StreamMonitorPage />} />
        <Route path="settings" element={<PlaceholderPage eyebrow="PREFERENCES" title="設定" description="表示やアプリケーションの設定をここに追加していきます。" icon="settings" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
