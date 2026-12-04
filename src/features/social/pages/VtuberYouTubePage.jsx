import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ArrowUpRight,
  CalendarClock,
  Clock3,
  Play,
  Radio,
  RefreshCw,
  Clock,
  Check,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useVtubers } from '../../../hooks/useVtubers.js'
import { fetchVtuberYoutubeVideos, getApiErrorMessage } from '../../../services/api.js'
import { addWatchLaterVideo, isInWatchLater } from '../../watchLater/watchLaterStorage.js'

const TABS = [
  { id: 'all', label: 'すべて', icon: Play },
  { id: 'live', label: '配信中', icon: Radio },
  { id: 'upcoming', label: '配信予定', icon: CalendarClock },
  { id: 'archive', label: 'アーカイブ', icon: Archive },
]

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatDuration(seconds) {
  if (seconds == null || seconds <= 0) return ''
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

function getMyTubeUrl(videoId) {
  return `http://localhost:5000/react/MediaPlayer/watch?v=${encodeURIComponent(videoId)}&type=youtube`
}

function VideoCard({ video, channelName }) {
  const [saved, setSaved] = useState(() => isInWatchLater(video.id))
  const handleWatchLater = () => {
    if (saved) return
    addWatchLaterVideo({ videoId: video.id, title: video.title, channelName, thumbnailUrl: video.thumbnail, videoUrl: video.url })
    setSaved(true)
  }
  const statusLabel = {
    live: '配信中',
    upcoming: '配信予定',
    archive: 'アーカイブ',
  }[video.status] || '動画'
  const dateLabel = video.status === 'upcoming'
    ? formatDate(video.scheduled_start_time)
    : formatDate(video.published_at)
  const duration = video.status === 'archive' ? formatDuration(video.duration_seconds) : ''

  return (
    <article className="youtube-video-card">
      <a className="youtube-video-card-main" href={video.url} target="_blank" rel="noopener noreferrer">
      <div className="youtube-video-thumbnail">
        {video.thumbnail ? (
          <img src={video.thumbnail} alt="" loading="lazy" />
        ) : (
          <div className="youtube-thumbnail-placeholder"><Play size={28} /></div>
        )}
        {duration && <span className="youtube-video-duration">{duration}</span>}
        <span className={`youtube-video-status status-${video.status}`}>
          {video.status === 'live' && <Radio size={12} />}
          {video.status === 'upcoming' && <CalendarClock size={12} />}
          {video.status === 'archive' && <Archive size={12} />}
          {statusLabel}
        </span>
      </div>
      <div className="youtube-video-info">
        <h3>{video.title}</h3>
        <div className="youtube-video-meta">
          <span><Clock3 size={12} /> {dateLabel || '日時不明'}</span>
        </div>
      </div>
      </a>
      <div className="youtube-video-actions">
        <button type="button" className={saved ? "youtube-video-action watch-later-added" : "youtube-video-action watch-later-add"} onClick={handleWatchLater} disabled={saved}>
          {saved ? <Check size={13} /> : <Clock size={13} />} {saved ? "追加済み" : "あとでみる"}
        </button>
        <a className="youtube-video-action" href={video.url} target="_blank" rel="noopener noreferrer">
          YouTubeで開く <ArrowUpRight size={12} />
        </a>
        <a className="youtube-video-action mytube" href={getMyTubeUrl(video.id)} target="_blank" rel="noopener noreferrer">
          MyTubeで開く <ArrowUpRight size={12} />
        </a>
      </div>
    </article>
  )
}

export default function VtuberYouTubePage() {
  const { id } = useParams()
  const { vtubers, loading: vtubersLoading, error: vtubersError } = useVtubers()
  const vtuber = vtubers.find((item) => String(item.id) === id)
  const [videos, setVideos] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [videosLoading, setVideosLoading] = useState(false)
  const [videosError, setVideosError] = useState('')
  const [manualRefreshing, setManualRefreshing] = useState(false)

  async function refreshVideos() {
    if (!vtuber?.id || manualRefreshing) return
    setManualRefreshing(true)
    setVideosError('')
    try {
      const items = await fetchVtuberYoutubeVideos(vtuber.id, { refresh: true })
      setVideos(Array.isArray(items) ? items : [])
    } catch (requestError) {
      setVideosError(getApiErrorMessage(requestError))
    } finally {
      setManualRefreshing(false)
    }
  }

  useEffect(() => {
    if (!vtuber?.id) return undefined

    let active = true
    setVideosLoading(true)
    setVideosError('')
    setVideos([])

    fetchVtuberYoutubeVideos(vtuber.id)
      .then((items) => {
        if (active) setVideos(Array.isArray(items) ? items : [])
      })
      .catch((requestError) => {
        if (active) setVideosError(getApiErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setVideosLoading(false)
      })

    return () => {
      active = false
    }
  }, [vtuber?.id])

  const counts = useMemo(() => ({
    all: videos.length,
    live: videos.filter((video) => video.status === 'live').length,
    upcoming: videos.filter((video) => video.status === 'upcoming').length,
    archive: videos.filter((video) => video.status === 'archive').length,
  }), [videos])

  const visibleVideos = useMemo(() => {
    const filtered = activeTab === 'all'
      ? videos
      : videos.filter((video) => video.status === activeTab)

    return [...filtered].sort((a, b) => {
      if (activeTab === 'upcoming') {
        return new Date(a.scheduled_start_time || 0) - new Date(b.scheduled_start_time || 0)
      }
      return new Date(b.published_at || 0) - new Date(a.published_at || 0)
    })
  }, [videos, activeTab])

  if (vtubersLoading) return <div className="empty-state">チャンネル情報を読み込んでいます...</div>
  if (vtubersError) return <div className="notice notice-error"><strong>データを取得できません</strong><span>{vtubersError}</span></div>
  if (!vtuber) return <div className="empty-state"><strong>VTuberが見つかりません</strong><Link to="/vtubers">VTuber一覧へ戻る</Link></div>

  const channelId = vtuber.youtube_id?.trim()
  const channelUrl = channelId
    ? channelId.startsWith('@') || channelId.startsWith('http')
      ? channelId.startsWith('http') ? channelId : `https://www.youtube.com/${channelId}`
      : `https://www.youtube.com/channel/${encodeURIComponent(channelId)}`
    : null

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">YOUTUBE CHANNEL</span>
        <h1>{vtuber.name}</h1>
        <p>{vtuber.group || 'VTuber'} の配信・動画一覧</p>
      </section>

      <div className="social-page-toolbar">
        <Link className="social-back-link" to="/vtubers">← VTuber一覧</Link>
        {channelUrl && <a className="social-external-link" href={channelUrl} target="_blank" rel="noreferrer">YouTubeチャンネルを開く <ArrowUpRight size={15} /></a>}
      </div>

      {!channelId ? (
        <div className="empty-state"><Play size={28} /><strong>YouTubeチャンネルが登録されていません</strong><span>VTuberのCSVにyoutube_idを設定してください。</span></div>
      ) : !channelId.startsWith('UC') ? (
        <div className="empty-state"><Play size={28} /><strong>チャンネルIDを確認してください</strong><span>動画一覧の取得にはUCから始まるYouTubeチャンネルIDが必要です。</span></div>
      ) : (
        <section className="youtube-library-section">
          <div className="youtube-library-heading">
            <div>
              <span className="eyebrow">CHANNEL LIBRARY</span>
              <h2>{vtuber.name} の動画</h2>
            </div>
            <div className="youtube-heading-actions">
              {!videosLoading && !videosError && <span className="youtube-total-count">{videos.length} VIDEOS</span>}
              <button className="video-refresh-button" type="button" onClick={refreshVideos} disabled={videosLoading || manualRefreshing}>
                <RefreshCw size={14} className={manualRefreshing ? 'is-spinning' : ''} />
                {manualRefreshing ? '更新中...' : '手動更新'}
              </button>
            </div>
          </div>

          <div className="youtube-tabs" role="tablist" aria-label="動画の種類">
            {TABS.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                className={activeTab === tabId ? 'youtube-tab active' : 'youtube-tab'}
                onClick={() => setActiveTab(tabId)}
              >
                <Icon size={15} />
                <span>{label}</span>
                <span className="youtube-tab-count">{counts[tabId]}</span>
              </button>
            ))}
          </div>

          {videosLoading ? (
            <div className="empty-state youtube-loading-state">YouTube動画を取得しています...</div>
          ) : videosError ? (
            <div className="notice notice-error"><strong>動画を取得できませんでした</strong><span>{videosError}</span><small>YouTube APIキー、チャンネルID、PersonalHubのログを確認してください。</small></div>
          ) : visibleVideos.length === 0 ? (
            <div className="empty-state youtube-loading-state">
              <Play size={26} />
              <strong>{activeTab === 'all' ? '動画が見つかりません' : `${TABS.find((tab) => tab.id === activeTab)?.label}の動画はありません`}</strong>
              <span>チャンネルに動画がある場合は、youtube_idが正しいか確認してください。</span>
            </div>
          ) : (
            <div className="youtube-video-grid">
              {visibleVideos.map((video) => <VideoCard key={video.id} video={video} channelName={vtuber.name} />)}
            </div>
          )}

          <p className="social-help-text">チャンネルの最新50件を対象にしています。通常アクセスでは15分間キャッシュを利用し、手動更新で最新情報を取得します。</p>
        </section>
      )}
    </div>
  )
}
