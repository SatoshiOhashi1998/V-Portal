const LEGACY_STORAGE_KEY = 'vportal_watch_later'
const CHANGE_EVENT = 'watch-later-change'
let cachedVideos = []
let loaded = false

function notify() {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT))
}

async function migrateLegacyVideos() {
  let raw
  try { raw = window.localStorage.getItem(LEGACY_STORAGE_KEY) } catch { return }
  if (!raw) return
  let parsed
  try { parsed = JSON.parse(raw) } catch { return }
  if (!parsed || !Array.isArray(parsed.videos) || parsed.videos.length === 0) {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    return
  }
  const response = await fetch('/api/watch-later', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ videos: parsed.videos }),
  })
  if (!response.ok) throw new Error('あとでみるデータの移行に失敗しました')
  window.localStorage.removeItem(LEGACY_STORAGE_KEY)
}

export async function refreshWatchLaterVideos() {
  await migrateLegacyVideos()
  const response = await fetch('/api/watch-later', { headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('あとでみる一覧を取得できませんでした')
  const payload = await response.json()
  cachedVideos = Array.isArray(payload.data) ? payload.data : []
  loaded = true
  notify()
  return cachedVideos
}

export function getWatchLaterVideos() {
  return cachedVideos
}

export function isInWatchLater(videoId) {
  return cachedVideos.some((video) => video.videoId === videoId)
}

export function subscribeWatchLater(callback) {
  const handleChange = () => callback(cachedVideos)
  window.addEventListener(CHANGE_EVENT, handleChange)
  const timer = window.setInterval(() => refreshWatchLaterVideos().catch(() => {}), 5000)
  if (!loaded) refreshWatchLaterVideos().catch(() => {})
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange)
    window.clearInterval(timer)
  }
}

export async function addWatchLaterVideo(video) {
  if (!video?.videoId) return cachedVideos
  const response = await fetch('/api/watch-later', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      ...video,
      title: video.title || 'タイトル不明',
      channelName: video.channelName || '',
      thumbnailUrl: video.thumbnailUrl || '',
      videoUrl: video.videoUrl || '',
    }),
  })
  if (!response.ok) throw new Error('あとでみるへの追加に失敗しました')
  const payload = await response.json()
  cachedVideos = payload.data?.videos || []
  loaded = true
  notify()
  return cachedVideos
}

export async function removeWatchLaterVideo(videoId) {
  const response = await fetch(`/api/watch-later/${encodeURIComponent(videoId)}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('あとでみるからの削除に失敗しました')
  return refreshWatchLaterVideos()
}

refreshWatchLaterVideos().catch(() => {})
