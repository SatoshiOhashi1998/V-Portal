const STORAGE_KEY = 'vportal_watch_later'
const STORAGE_VERSION = 1

function readData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { version: STORAGE_VERSION, videos: [] }
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.videos)) {
      return { version: STORAGE_VERSION, videos: [] }
    }
    return { version: STORAGE_VERSION, videos: parsed.videos }
  } catch {
    return { version: STORAGE_VERSION, videos: [] }
  }
}

function writeVideos(videos) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ version: STORAGE_VERSION, videos }),
  )
}

export function getWatchLaterVideos() {
  return readData().videos
}

export function isInWatchLater(videoId) {
  return readData().videos.some((video) => video.videoId === videoId)
}

export function addWatchLaterVideo(video) {
  if (!video?.videoId) return getWatchLaterVideos()
  const videos = readData().videos
  if (videos.some((item) => item.videoId === video.videoId)) return videos

  const nextVideos = [
    {
      videoId: video.videoId,
      title: video.title || 'タイトル不明',
      channelName: video.channelName || '',
      thumbnailUrl: video.thumbnailUrl || '',
      videoUrl: video.videoUrl || '',
      addedAt: new Date().toISOString(),
    },
    ...videos,
  ]
  writeVideos(nextVideos)
  return nextVideos
}

export function removeWatchLaterVideo(videoId) {
  const nextVideos = readData().videos.filter((video) => video.videoId !== videoId)
  writeVideos(nextVideos)
  return nextVideos
}
