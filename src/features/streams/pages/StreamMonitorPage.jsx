import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, LoaderCircle, Plus, Radio, RefreshCw, Trash2, Video, Youtube } from 'lucide-react'
import {
  addTwitchChannel,
  deleteTwitchChannel,
  fetchTwitchChannels,
  fetchTwitchMonitorStatus,
  getApiErrorMessage,
  setTwitchChannelSettings,
  setTwitchMonitorEnabled,
  addYoutubeMonitorChannel,
  deleteYoutubeMonitorChannel,
  fetchYoutubeMonitorChannels,
  fetchYoutubeMonitorStatus,
  setYoutubeChannelSettings,
  setYoutubeMonitorEnabled,
} from '../../../services/api.js'

function TwitchMonitorPanel() {
  const [channels, setChannels] = useState([])
  const [status, setStatus] = useState(null)
  const [channelUrl, setChannelUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [channelData, statusData] = await Promise.all([
        fetchTwitchChannels(),
        fetchTwitchMonitorStatus(),
      ])
      setChannels(channelData)
      setStatus(statusData)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const intervalId = window.setInterval(loadData, 60_000)
    return () => window.clearInterval(intervalId)
  }, [loadData])

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!channelUrl.trim()) return
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      await addTwitchChannel(channelUrl.trim())
      setChannelUrl('')
      setMessage('Twitchチャンネルを登録しました。')
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  const updateChannel = async (channel, changes) => {
    setBusyId(channel.twitch_user_id)
    setError('')
    try {
      await setTwitchChannelSettings(channel.twitch_user_id, changes)
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusyId('')
    }
  }

  const removeChannel = async (channel) => {
    if (!window.confirm(`${channel.user_login} を監視対象から削除しますか？`)) return
    setBusyId(channel.twitch_user_id)
    setError('')
    try {
      await deleteTwitchChannel(channel.twitch_user_id)
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusyId('')
    }
  }

  const toggleMonitor = async (enabled) => {
    setError('')
    setMessage('')
    try {
      await setTwitchMonitorEnabled(enabled)
      setMessage(enabled ? '監視を再開しました。次回の確認は状態の記録のみ行います。' : '監視を停止しました。')
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }

  return (
    <div className="page-stack stream-monitor-page">
      <section className="page-intro">
        <span className="eyebrow">LIVE STREAM AUTOMATION</span>
        <h1>Twitch配信監視</h1>
        <p>Twitchチャンネルを登録すると、5分ごとに配信状況を確認して開始時にブラウザで開きます。</p>
      </section>

      {error && <div className="notice notice-error"><strong>処理に失敗しました</strong><span>{error}</span></div>}
      {message && <div className="stream-notice-success">{message}</div>}

      <section className="stream-monitor-overview">
        <div>
          <span className="eyebrow">MONITOR STATUS</span>
          <div className="stream-monitor-status-line">
            <span className={status?.enabled ? 'stream-status-dot active' : 'stream-status-dot'} />
            <strong>{status?.enabled ? '監視中' : '停止中'}</strong>
            <span className="stream-status-meta">監視間隔：5分</span>
          </div>
          <p>{status?.channels ?? 0} チャンネルを監視対象にしています。</p>
        </div>
        <div className="stream-monitor-actions">
          <button type="button" className="video-refresh-button" onClick={() => toggleMonitor(true)} disabled={status?.enabled}>
            <Radio size={15} /> 監視を開始
          </button>
          <button type="button" className="stream-stop-button" onClick={() => toggleMonitor(false)} disabled={!status?.enabled}>
            監視を停止
          </button>
          <button type="button" className="stream-icon-button" onClick={loadData} title="再読み込み"><RefreshCw size={15} /></button>
        </div>
      </section>

      <section className="stream-add-panel">
        <div><span className="eyebrow">ADD CHANNEL</span><h2>Twitchチャンネルを追加</h2></div>
        <form onSubmit={handleAdd} className="stream-add-form">
          <input value={channelUrl} onChange={(event) => setChannelUrl(event.target.value)} placeholder="https://www.twitch.tv/channel_name" aria-label="TwitchチャンネルURLまたはログイン名" />
          <button className="video-refresh-button" type="submit" disabled={submitting || !channelUrl.trim()}>
            {submitting ? <LoaderCircle size={15} className="is-spinning" /> : <Plus size={15} />} 登録
          </button>
        </form>
        <p>チャンネルURLまたはログイン名を入力してください。TwitchユーザーIDは自動取得します。</p>
      </section>

      <section className="stream-channel-section">
        <div className="section-heading"><div><span className="eyebrow">REGISTERED CHANNELS</span><h2>監視チャンネル</h2></div><span className="result-count">{channels.length} CHANNELS</span></div>
        {loading ? <div className="empty-state"><LoaderCircle size={22} className="is-spinning" />読み込み中...</div> : channels.length === 0 ? (
          <div className="empty-state"><Radio size={25} /><strong>監視チャンネルがありません</strong><span>上の入力欄からTwitchチャンネルを登録してください。</span></div>
        ) : (
          <div className="stream-channel-list">
            {channels.map((channel) => {
              const state = channel.state
              const busy = busyId === channel.twitch_user_id
              return (
                <article className="stream-channel-card" key={channel.twitch_user_id}>
                  <div className="stream-channel-main">
                    <div className="stream-channel-avatar"><Radio size={19} /></div>
                    <div className="stream-channel-info">
                      <div className="stream-channel-title-row"><h3>{channel.user_login}</h3><span className={state?.is_live ? 'stream-live-badge' : 'stream-offline-badge'}>{state ? (state.is_live ? 'LIVE' : 'OFFLINE') : '未確認'}</span></div>
                      {state?.is_live ? <><p>{state.title || '配信中'}</p><small>{state.game_name || 'カテゴリ未設定'} · 開始 {state.started_at ? new Date(state.started_at).toLocaleString('ja-JP') : '不明'}</small></> : <p className="stream-channel-muted">{state?.detected_at ? `最終確認：${new Date(state.detected_at).toLocaleString('ja-JP')}` : 'まだ配信状況を確認していません'}</p>}
                    </div>
                    <a className="stream-external-link" href={channel.channel_url} target="_blank" rel="noreferrer" title="Twitchチャンネルを開く"><ExternalLink size={15} /></a>
                  </div>
                  {state?.is_live && videoId && (
                    <div className="stream-channel-controls">
                      <a
                        className="video-refresh-button"
                        href={`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Youtube size={15} /> YouTubeで開く
                      </a>
                      <a
                        className="stream-stop-button"
                        href={`http://localhost:5000/react/MediaPlayer/watch?v=${encodeURIComponent(videoId)}&type=youtube`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Video size={15} /> MyTubeで開く
                      </a>
                    </div>
                  )}
                  <div className="stream-channel-controls">
                    <label><input type="checkbox" checked={channel.is_monitoring} disabled={busy} onChange={(event) => updateChannel(channel, { is_monitoring: event.target.checked })} />監視</label>
                    <label><input type="checkbox" checked={channel.auto_open} disabled={busy} onChange={(event) => updateChannel(channel, { auto_open: event.target.checked })} />自動起動</label>
                    <button type="button" className="stream-delete-button" disabled={busy} onClick={() => removeChannel(channel)} aria-label={`${channel.user_login}を削除`}><Trash2 size={15} />削除</button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}


function YouTubeMonitorPanel() {
  const [channels, setChannels] = useState([])
  const [status, setStatus] = useState(null)
  const [channelUrl, setChannelUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadData = useCallback(async () => {
    setError('')
    try {
      const [channelData, statusData] = await Promise.all([
        fetchYoutubeMonitorChannels(),
        fetchYoutubeMonitorStatus(),
      ])
      setChannels(channelData)
      setStatus(statusData)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const intervalId = window.setInterval(loadData, 60_000)
    return () => window.clearInterval(intervalId)
  }, [loadData])

  const handleAdd = async (event) => {
    event.preventDefault()
    if (!channelUrl.trim()) return
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      await addYoutubeMonitorChannel(channelUrl.trim())
      setChannelUrl('')
      setMessage('YouTubeチャンネルを登録しました。')
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  const updateChannel = async (channel, changes) => {
    setBusyId(channel.channel_id)
    setError('')
    try {
      await setYoutubeChannelSettings(channel.channel_id, changes)
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusyId('')
    }
  }

  const removeChannel = async (channel) => {
    if (!window.confirm(`${channel.channel_name} を監視対象から削除しますか？`)) return
    setBusyId(channel.channel_id)
    setError('')
    try {
      await deleteYoutubeMonitorChannel(channel.channel_id)
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusyId('')
    }
  }

  const toggleMonitor = async (enabled) => {
    setError('')
    setMessage('')
    try {
      await setYoutubeMonitorEnabled(enabled)
      setMessage(enabled ? '監視を再開しました。次回の確認は状態の記録のみ行います。' : '監視を停止しました。')
      await loadData()
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    }
  }

  return (
    <div className="page-stack stream-monitor-page">
      <section className="page-intro">
        <span className="eyebrow">LIVE STREAM AUTOMATION</span>
        <h1>YouTube配信監視</h1>
        <p>登録したYouTubeチャンネルをyt-dlpで5分ごとに確認し、配信開始時にブラウザで開きます。</p>
      </section>

      {error && <div className="notice notice-error"><strong>処理に失敗しました</strong><span>{error}</span></div>}
      {message && <div className="stream-notice-success">{message}</div>}

      <section className="stream-monitor-overview">
        <div>
          <span className="eyebrow">MONITOR STATUS</span>
          <div className="stream-monitor-status-line">
            <span className={status?.enabled ? 'stream-status-dot active' : 'stream-status-dot'} />
            <strong>{status?.enabled ? '監視中' : '停止中'}</strong>
            <span className="stream-status-meta">監視間隔：5分</span>
          </div>
          <p>{status?.channels ?? 0} チャンネルを監視対象にしています。</p>
        </div>
        <div className="stream-monitor-actions">
          <button type="button" className="video-refresh-button" onClick={() => toggleMonitor(true)} disabled={status?.enabled}>
            <Radio size={15} /> 監視を開始
          </button>
          <button type="button" className="stream-stop-button" onClick={() => toggleMonitor(false)} disabled={!status?.enabled}>
            監視を停止
          </button>
          <button type="button" className="stream-icon-button" onClick={loadData} title="再読み込み"><RefreshCw size={15} /></button>
        </div>
      </section>

      <section className="stream-add-panel">
        <div><span className="eyebrow">ADD CHANNEL</span><h2>YouTubeチャンネルを追加</h2></div>
        <form onSubmit={handleAdd} className="stream-add-form">
          <input value={channelUrl} onChange={(event) => setChannelUrl(event.target.value)} placeholder="https://www.youtube.com/@channel" aria-label="YouTubeチャンネルURL" />
          <button className="video-refresh-button" type="submit" disabled={submitting || !channelUrl.trim()}>
            {submitting ? <LoaderCircle size={15} className="is-spinning" /> : <Plus size={15} />} 登録
          </button>
        </form>
        <p>@ハンドルまたはチャンネルID形式のURLを入力してください。チャンネルIDは自動取得します。</p>
      </section>

      <section className="stream-channel-section">
        <div className="section-heading"><div><span className="eyebrow">REGISTERED CHANNELS</span><h2>監視チャンネル</h2></div><span className="result-count">{channels.length} CHANNELS</span></div>
        {loading ? <div className="empty-state"><LoaderCircle size={22} className="is-spinning" />読み込み中...</div> : channels.length === 0 ? (
          <div className="empty-state"><Video size={25} /><strong>監視チャンネルがありません</strong><span>上の入力欄からYouTubeチャンネルを登録してください。</span></div>
        ) : (
          <div className="stream-channel-list">
            {channels.map((channel) => {
              const state = channel.state
              const videoId = state?.video_id
              const busy = busyId === channel.channel_id
              return (
                <article className="stream-channel-card" key={channel.channel_id}>
                  <div className="stream-channel-main">
                    <div className="stream-channel-avatar"><Video size={19} /></div>
                    <div className="stream-channel-info">
                      <div className="stream-channel-title-row"><h3>{channel.channel_name}</h3><span className={state?.is_live ? 'stream-live-badge' : 'stream-offline-badge'}>{state ? (state.is_live ? 'LIVE' : 'OFFLINE') : '未確認'}</span></div>
                      {state?.is_live ? <p>{state.title || '配信中'}</p> : <p className="stream-channel-muted">{channel.last_error ? `取得エラー：${channel.last_error}` : channel.last_checked_at ? `最終確認：${new Date(channel.last_checked_at).toLocaleString('ja-JP')}` : 'まだ配信状況を確認していません'}</p>}
                      {state?.is_live && <small>{state.started_at ? `開始 ${new Date(state.started_at).toLocaleString('ja-JP')}` : '配信中'}</small>}
                      {state?.is_live && channel.last_error && <small className="stream-channel-muted">取得エラーのため前回状態を表示中</small>}
                    </div>
                    <a className="stream-external-link" href={channel.channel_url} target="_blank" rel="noreferrer" title="YouTubeチャンネルを開く"><ExternalLink size={15} /></a>
                  </div>
                  <div className="stream-channel-controls">
                    <label><input type="checkbox" checked={channel.is_monitoring} disabled={busy} onChange={(event) => updateChannel(channel, { is_monitoring: event.target.checked })} />監視</label>
                    <label><input type="checkbox" checked={channel.auto_open} disabled={busy} onChange={(event) => updateChannel(channel, { auto_open: event.target.checked })} />自動起動</label>
                    <button type="button" className="stream-delete-button" disabled={busy} onClick={() => removeChannel(channel)} aria-label={`${channel.channel_name}を削除`}><Trash2 size={15} />削除</button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default function StreamMonitorPage() {
  const [platform, setPlatform] = useState('youtube')

  return (
    <>
      <nav className="stream-platform-tabs" aria-label="配信サービス">
        <button
          type="button"
          className={platform === 'youtube' ? 'video-refresh-button' : 'stream-stop-button'}
          aria-pressed={platform === 'youtube'}
          onClick={() => setPlatform('youtube')}
        >
          <Video size={15} /> YouTube
        </button>
        <button
          type="button"
          className={platform === 'twitch' ? 'video-refresh-button' : 'stream-stop-button'}
          aria-pressed={platform === 'twitch'}
          onClick={() => setPlatform('twitch')}
        >
          <Radio size={15} /> Twitch
        </button>
      </nav>
      {platform === 'youtube' ? <YouTubeMonitorPanel /> : <TwitchMonitorPanel />}
    </>
  )
}
