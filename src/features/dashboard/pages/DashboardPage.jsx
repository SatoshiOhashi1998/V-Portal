import { ArrowRight, Heart, Radio, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import VtuberCard from '../../../components/vtubers/VtuberCard.jsx'
import { useVtubers } from '../../../hooks/useVtubers.js'

export default function DashboardPage() {
  const { vtubers, loading, error } = useVtubers()
  const favorites = vtubers.filter((vtuber) => vtuber.favorite)

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-orb welcome-orb-one" /><div className="welcome-orb welcome-orb-two" />
        <div className="welcome-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR VTUBER COLLECTION</span>
          <h1>好きなVTuberの活動を、<br /><span>ひとつの場所に。</span></h1>
          <p>お気に入りの配信者や動画へ、いつでもアクセス。</p>
          <Link className="primary-button" to="/vtubers">VTuberを探す <ArrowRight size={16} /></Link>
        </div>
        <div className="welcome-decoration" aria-hidden="true">
          <div className="decoration-ring ring-one" /><div className="decoration-ring ring-two" />
          <div className="decoration-star">✦</div><div className="decoration-small-star">✧</div>
        </div>
      </section>

      {error && <div className="notice notice-error"><strong>APIに接続できません</strong><span>{error}</span><small>Flaskサーバーを起動し、APIが利用できる状態にしてください。</small></div>}

      <section className="stats-grid" aria-label="登録状況">
        <div className="stat-card"><div className="stat-icon stat-icon-purple"><Users size={19} /></div><div><span className="stat-label">登録VTuber</span><strong>{loading ? '—' : vtubers.length}</strong></div><span className="stat-unit">CHANNELS</span></div>
        <div className="stat-card"><div className="stat-icon stat-icon-pink"><Heart size={19} /></div><div><span className="stat-label">お気に入り</span><strong>{loading ? '—' : favorites.length}</strong></div><span className="stat-unit">FAVORITES</span></div>
        <div className="stat-card"><div className="stat-icon stat-icon-blue"><Radio size={19} /></div><div><span className="stat-label">データ接続</span><strong className={error ? 'status-offline' : loading ? '' : 'status-online'}>{loading ? '確認中' : error ? '未接続' : '接続中'}</strong></div><span className="stat-unit">API STATUS</span></div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><span className="eyebrow">YOUR PICKS</span><h2>お気に入りのVTuber</h2></div>
          <Link className="text-link" to="/favorites">すべて見る <ArrowRight size={15} /></Link>
        </div>
        {loading ? <div className="empty-state">VTuberデータを読み込んでいます...</div> : favorites.length ? (
          <div className="vtuber-grid">{favorites.slice(0, 4).map((vtuber) => <VtuberCard key={vtuber.id} vtuber={vtuber} />)}</div>
        ) : (
          <div className="empty-state"><Heart size={22} /><strong>お気に入りはまだありません</strong><span>VTuber一覧からお気に入りを設定したデータを登録してください。</span></div>
        )}
      </section>
    </div>
  )
}
