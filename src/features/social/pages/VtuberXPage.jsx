import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useVtubers } from '../../../hooks/useVtubers.js'
import { loadXTimeline } from '../../../services/xWidgets.js'

export default function VtuberXPage() {
  const { id } = useParams()
  const { vtubers, loading, error } = useVtubers()
  const timelineRef = useRef(null)
  const [embedError, setEmbedError] = useState(false)
  const vtuber = vtubers.find((item) => String(item.id) === id)
  const accountId = vtuber?.twitter_id?.replace(/^@/, '').trim()
  const profileUrl = accountId ? `https://twitter.com/${encodeURIComponent(accountId)}` : null

  useEffect(() => {
    const container = timelineRef.current
    if (!accountId || !container) return undefined

    let active = true
    setEmbedError(false)

    loadXTimeline(container).catch((loadError) => {
      console.warn('X timeline could not be initialized:', loadError)
      if (active) setEmbedError(true)
    })

    return () => {
      active = false
    }
  }, [accountId])

  if (loading) return <div className="empty-state">Xアカウント情報を読み込んでいます...</div>
  if (error) return <div className="notice notice-error"><strong>データを取得できません</strong><span>{error}</span></div>
  if (!vtuber) return <div className="empty-state"><strong>VTuberが見つかりません</strong><Link to="/vtubers">VTuber一覧へ戻る</Link></div>

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">X TIMELINE</span>
        <h1>{vtuber.name}</h1>
        <p>{vtuber.group || 'VTuber'} のX投稿</p>
      </section>
      <div className="social-page-toolbar">
        <Link className="social-back-link" to="/vtubers">← VTuber一覧</Link>
        {profileUrl && <a className="social-external-link" href={profileUrl} target="_blank" rel="noreferrer">Xでプロフィールを開く <ArrowUpRight size={15} /></a>}
      </div>
      {!accountId ? (
        <div className="empty-state"><MessageCircle size={28} /><strong>Xアカウントが登録されていません</strong><span>VTuberのCSVにtwitter_idを設定してください。</span></div>
      ) : (
        <section className="social-content-panel x-timeline-panel">
          <div className="social-panel-heading"><div><MessageCircle size={19} /><strong>{vtuber.name} のポスト</strong></div><span>POSTS</span></div>
          {embedError ? (
            <div className="x-embed-fallback">
              <MessageCircle size={28} />
              <strong>Xのタイムラインを読み込めませんでした</strong>
              <span>X側の一時的な制限（HTTP 429）や通信環境により、埋め込みが利用できない場合があります。</span>
              <a className="social-external-link" href={profileUrl} target="_blank" rel="noreferrer">Xでポストを確認する <ArrowUpRight size={15} /></a>
            </div>
          ) : (
            <div className="x-timeline-container" key={accountId} ref={timelineRef}>
              <a className="twitter-timeline" data-theme="dark" data-chrome="noheader nofooter" data-height="720" href={profileUrl}>@{accountId} のポスト</a>
            </div>
          )}
          <p className="social-help-text">Xの埋め込み機能を利用しています。表示されない場合は「Xでプロフィールを開く」から確認できます。</p>
        </section>
      )}
    </div>
  )
}
