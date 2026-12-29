import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Archive,
  CalendarClock,
  Clock3,
  Play,
  Radio,
  RefreshCw,
  Search,
  Star,
  Clock,
  Check,
} from 'lucide-react'
import { fetchAllVtuberYoutubeVideos, getApiErrorMessage } from '../../../services/api.js'
import { addWatchLaterVideo, isInWatchLater, subscribeWatchLater } from '../../watchLater/watchLaterStorage.js'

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
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`
}

function getMyTubeUrl(videoId) {
  return `http://localhost:5000/react/MediaPlayer/watch?v=${encodeURIComponent(videoId)}&type=youtube`
}

function VideoCard({ video, saved }) {
  const [saving, setSaving] = useState(false)
  const handleWatchLater = async () => {
    if (saved || saving) return
    setSaving(true)
    try {
      await addWatchLaterVideo({ videoId: video.id, title: video.title, channelName: video.vtuber_name, thumbnailUrl: video.thumbnail, videoUrl: video.url })
    } catch {
      // Keep the control available when the API request fails.
    } finally {
      setSaving(false)
    }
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
        <div className="all-video-channel">
          <span>{video.vtuber_name}</span>
          {video.favorite && <Star size={12} fill="currentColor" />}
          {video.group && <small>{video.group}</small>}
        </div>
        <div className="youtube-video-meta">
          <span><Clock3 size={12} /> {dateLabel || '日時不明'}</span>
        </div>
      </div>
      </a>
      <div className="youtube-video-actions">
        <button type="button" className={saved ? "youtube-video-action watch-later-added" : "youtube-video-action watch-later-add"} onClick={handleWatchLater} disabled={saved || saving}>
          {saved ? <Check size={13} /> : <Clock size={13} />} {saved ? "追加済み" : saving ? "追加中..." : "あとでみる"}
        </button>
        <a className="youtube-video-action" href={video.url} target="_blank" rel="noopener noreferrer">
          YouTubeで開く
        </a>
        <a className="youtube-video-action mytube" href={getMyTubeUrl(video.id)} target="_blank" rel="noopener noreferrer">
          MyTubeで開く
        </a>
      </div>
    </article>
  )
}

export default function VideosPage() {
  const [videos, setVideos] = useState([])
  const [errors, setErrors] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedGroup, setSelectedGroup] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [watchLaterVersion, setWatchLaterVersion] = useState(0)

  useEffect(() => subscribeWatchLater(() => setWatchLaterVersion((value) => value + 1)), [])

  const loadVideos = useCallback(async ({ refresh = false } = {}) => {
    if (refresh) setRefreshing(true)
    else setLoading(true)
    setError('')
    try {
      const result = await fetchAllVtuberYoutubeVideos({ refresh })
      setVideos(result.videos)
      setErrors(result.errors)
      setLastUpdated(new Date())
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadVideos()
  }, [loadVideos])

  const groups = useMemo(
    () => [...new Set(videos.map((video) => video.group).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ja')),
    [videos],
  )

  const counts = useMemo(() => ({
    all: videos.length,
    live: videos.filter((video) => video.status === 'live').length,
    upcoming: videos.filter((video) => video.status === 'upcoming').length,
    archive: videos.filter((video) => video.status === 'archive').length,
  }), [videos])

  const visibleVideos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return videos
      .filter((video) => activeTab === 'all' || video.status === activeTab)
      .filter((video) => selectedGroup === 'all' || video.group === selectedGroup)
      .filter((video) => !favoritesOnly || video.favorite)
      .filter((video) => !query || [video.title, video.vtuber_name, video.group].some((value) => (value || '').toLocaleLowerCase().includes(query)))
      .sort((a, b) => {
        if (activeTab === 'upcoming') {
          return new Date(a.scheduled_start_time || 0) - new Date(b.scheduled_start_time || 0)
        }
        if (activeTab === 'all' && a.status !== b.status) {
          const priority = { live: 0, upcoming: 1, archive: 2 }
          return (priority[a.status] ?? 3) - (priority[b.status] ?? 3)
        }
        return new Date(b.published_at || 0) - new Date(a.published_at || 0)
      })
  }, [videos, activeTab, selectedGroup, favoritesOnly, search])

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">VIDEO & STREAM LIBRARY</span>
        <h1>動画・配信</h1>
        <p>登録しているVTuberのYouTube動画・配信をまとめて確認できます。</p>
      </section>

      <section className="youtube-library-section">
        <div className="youtube-library-heading">
          <div>
            <span className="eyebrow">ALL CHANNELS</span>
            <h2>全VTuberの動画</h2>
          </div>
          <div className="video-refresh-area">
            {lastUpdated && <span className="video-updated-at">読み込み {lastUpdated.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span>}
            <button className="video-refresh-button" type="button" onClick={() => loadVideos({ refresh: true })} disabled={loading || refreshing}>
              <RefreshCw size={14} className={refreshing ? 'is-spinning' : ''} />
              {refreshing ? '更新中...' : '手動更新'}
            </button>
          </div>
        </div>

        <div className="video-cache-note">通常アクセスでは15分間キャッシュを利用します。手動更新するとキャッシュを無視して最新情報を取得します。</div>

        <div className="youtube-tabs" role="tablist" aria-label="動画の種類">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={activeTab === id} className={activeTab === id ? 'youtube-tab active' : 'youtube-tab'} onClick={() => setActiveTab(id)}>
              <Icon size={15} /><span>{label}</span><span className="youtube-tab-count">{counts[id]}</span>
            </button>
          ))}
        </div>

        <div className="video-library-filters">
          <label className="video-search-field">
            <Search size={15} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="動画タイトル・VTuber名で検索" />
          </label>
          <select value={selectedGroup} onChange={(event) => setSelectedGroup(event.target.value)} aria-label="グループで絞り込み">
            <option value="all">すべてのグループ</option>
            {groups.map((group) => <option key={group} value={group}>{group}</option>)}
          </select>
          <button type="button" className={favoritesOnly ? 'video-filter-toggle active' : 'video-filter-toggle'} onClick={() => setFavoritesOnly((value) => !value)}>
            <Star size={14} /> お気に入り
          </button>
        </div>

        {loading ? (
          <div className="empty-state youtube-loading-state">全VTuberの動画を取得しています...</div>
        ) : error ? (
          <div className="notice notice-error"><strong>動画を取得できませんでした</strong><span>{error}</span></div>
        ) : (
          <>
            {errors.length > 0 && <div className="notice notice-error"><strong>{errors.length}チャンネルの取得に失敗しました</strong><span>{errors.map((item) => item.vtuber_name).join('、')}</span></div>}
            {visibleVideos.length === 0 ? (
              <div className="empty-state youtube-loading-state">
                <Play size={26} />
                <strong>該当する動画がありません</strong>
                <span>絞り込み条件を変更するか、手動更新をお試しください。</span>
              </div>
            ) : (
              <div className="youtube-video-grid">
                {visibleVideos.map((video) => <VideoCard key={`${video.vtuber_id}-${video.id}`} video={video} saved={isInWatchLater(video.id)} watchLaterVersion={watchLaterVersion} />)}
              </div>
            )}
          </>
        )}
        <p className="social-help-text">各チャンネルの最新50件を対象にしています。動画カードを選択するとYouTubeで開きます。</p>
      </section>
    </div>
  )
}
