import { PlaySquare, Settings } from 'lucide-react'

export default function PlaceholderPage({ eyebrow, title, description, icon }) {
  const Icon = icon === 'settings' ? Settings : PlaySquare
  return (
    <div className="page-stack">
      <section className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></section>
      <div className="coming-soon">
        <div className="coming-soon-icon"><Icon size={25} /></div>
        <span className="eyebrow">COMING SOON</span>
        <h2>この機能は準備中です</h2>
        <p>基本レイアウトを先に整え、順次機能を追加していきます。</p>
      </div>
    </div>
  )
}
