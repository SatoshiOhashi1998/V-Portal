import { useMemo, useState } from 'react'
import { Search, Users } from 'lucide-react'
import VtuberCard from '../../../components/vtubers/VtuberCard.jsx'
import { useVtubers } from '../../../hooks/useVtubers.js'

export default function VtuberListPage({ favoritesOnly = false }) {
  const [query, setQuery] = useState('')
  const { vtubers, loading, error } = useVtubers()
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    return vtubers.filter((vtuber) => {
      if (favoritesOnly && !vtuber.favorite) return false
      if (!normalized) return true
      return [vtuber.name, vtuber.group, vtuber.twitter_id].some((value) => value?.toLocaleLowerCase().includes(normalized))
    })
  }, [favoritesOnly, query, vtubers])
  const title = favoritesOnly ? 'お気に入り' : 'VTuber一覧'

  return (
    <div className="page-stack">
      <section className="page-intro"><span className="eyebrow">COLLECTION</span><h1>{title}</h1><p>{favoritesOnly ? 'お気に入りに登録したVTuberを表示します。' : '登録されているVTuberを一覧で確認できます。'}</p></section>
      <div className="list-toolbar">
        <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="名前・グループで検索..." /></label>
        <span className="result-count">{loading ? '読み込み中...' : filtered.length + ' CHANNELS'}</span>
      </div>
      {error && <div className="notice notice-error"><strong>データを取得できません</strong><span>{error}</span></div>}
      {loading ? <div className="empty-state">VTuberデータを読み込んでいます...</div> : filtered.length ? (
        <div className="vtuber-grid">{filtered.map((vtuber) => <VtuberCard key={vtuber.id} vtuber={vtuber} />)}</div>
      ) : (
        <div className="empty-state"><Users size={24} /><strong>{query ? '該当するVTuberが見つかりません' : '表示できるVTuberがいません'}</strong><span>{query ? '検索キーワードを変更してください。' : 'CSVにVTuberデータを登録すると、ここに表示されます。'}</span></div>
      )}
    </div>
  )
}
