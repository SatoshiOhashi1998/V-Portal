import { ArrowUpRight, PlayCircle, Youtube } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useVtubers } from '../../../hooks/useVtubers.js'

export default function VtuberYouTubePage() {
  const { id } = useParams()
  const { vtubers, loading, error } = useVtubers()
  const vtuber = vtubers.find((item) => String(item.id) === id)

  if (loading) return <div className="empty-state">チャンネル情報を読み込んでいます...</div>
  if (error) return <div className="notice notice-error"><strong>データを取得できません</strong><span>{error}</span></div>
  if (!vtuber) return <div className="empty-state"><strong>VTuberが見つかりません</strong><Link to="/vtubers">VTuber一覧へ戻る</Link></div>

  const channelId = vtuber.youtube_id?.trim()
  const uploadsPlaylistId = channelId?.startsWith('UC') ? `UU${channelId.slice(2)}` : null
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
        <p>{vtuber.group || 'VTuber'} のYouTubeチャンネル</p>
      </section>
      <div className="social-page-toolbar">
        <Link className="social-back-link" to="/vtubers">← VTuber一覧</Link>
        {channelUrl && <a className="social-external-link" href={channelUrl} target="_blank" rel="noreferrer">YouTubeで開く <ArrowUpRight size={15} /></a>}
      </div>
      {!channelId ? (
        <div className="empty-state"><Youtube size={28} /><strong>YouTubeチャンネルが登録されていません</strong><span>VTuberのCSVにyoutube_idを設定してください。</span></div>
      ) : uploadsPlaylistId ? (
        <section className="social-content-panel">
          <div className="social-panel-heading"><div><Youtube size={19} /><strong>{vtuber.name} の動画</strong></div><span>CHANNEL VIDEOS</span></div>
          <div className="youtube-player-wrap">
            <iframe
              title={`${vtuber.name} のYouTube動画`}
              src={`https://www.youtube-nocookie.com/embed?listType=playlist&list=${encodeURIComponent(uploadsPlaylistId)}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
            />
          </div>
          <p className="social-help-text"><PlayCircle size={14} /> チャンネルの動画一覧を埋め込み表示しています。動画を選択するとこの画面内で再生できます。</p>
        </section>
      ) : (
        <div className="empty-state"><Youtube size={28} /><strong>動画一覧を表示できないチャンネルIDです</strong><span>チャンネルID（UCから始まるID）を登録すると、動画一覧を埋め込めます。</span></div>
      )}
    </div>
  )
}
