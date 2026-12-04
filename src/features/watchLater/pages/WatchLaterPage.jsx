import { useEffect, useState } from 'react'
import { Clock, ExternalLink, Play, Trash2 } from 'lucide-react'
import {
  getWatchLaterVideos,
  removeWatchLaterVideo,
} from '../watchLaterStorage.js'

function getMyTubeUrl(videoId) {
  return `http://localhost:5000/react/MediaPlayer/watch?v=${encodeURIComponent(videoId)}&type=youtube`
}

export default function WatchLaterPage() {
  const [videos, setVideos] = useState(() => getWatchLaterVideos())

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === 'vportal_watch_later') {
        setVideos(getWatchLaterVideos())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const handleRemove = (video) => {
    setVideos(removeWatchLaterVideo(video.videoId))
  }

  return (
    <div className="page-stack watch-later-page">
      <section className="page-intro">
        <span className="eyebrow">YOUR VIDEO LIST</span>
        <h1>あとでみる</h1>
        <p>あとで視聴したい動画を保存しておけます。この一覧は現在のブラウザに保存されます。</p>
      </section>

      <section className="watch-later-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SAVED VIDEOS</span>
            <h2>保存した動画</h2>
          </div>
          <span className="result-count">{videos.length} VIDEOS</span>
        </div>

        {videos.length === 0 ? (
          <div className="empty-state watch-later-empty">
            <Clock size={27} />
            <strong>あとでみる動画はありません</strong>
            <span>「動画・配信」ページから動画を追加してください。</span>
          </div>
        ) : (
          <div className="watch-later-grid">
            {videos.map((video) => (
              <article className="watch-later-card" key={video.videoId}>
                <a className="watch-later-card-main" href={getMyTubeUrl(video.videoId)}>
                  <div className="watch-later-thumbnail">
                    {video.thumbnailUrl
                      ? <img src={video.thumbnailUrl} alt="" loading="lazy" />
                      : <div className="youtube-thumbnail-placeholder"><Play size={26} /></div>}
                  </div>
                  <div className="watch-later-info">
                    <h3>{video.title}</h3>
                    {video.channelName && <span>{video.channelName}</span>}
                    <small>追加：{new Date(video.addedAt).toLocaleString('ja-JP')}</small>
                  </div>
                </a>
                <div className="watch-later-actions">
                  <a className="youtube-video-action mytube" href={getMyTubeUrl(video.videoId)}>
                    <Play size={13} /> MyTube
                  </a>
                  {video.videoUrl && (
                    <a className="youtube-video-action" href={video.videoUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={13} /> YouTube
                    </a>
                  )}
                  <button type="button" className="watch-later-remove" onClick={() => handleRemove(video)} aria-label={`${video.title}を削除`}>
                    <Trash2 size={15} /> 削除
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
