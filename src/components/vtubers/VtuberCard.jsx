import { ExternalLink, Heart, Youtube } from 'lucide-react'

function getInitials(name = '') {
  return [...name].slice(0, 2).join('')
}

export default function VtuberCard({ vtuber }) {
  const twitterId = vtuber.twitter_id?.replace(/^@/, '')
  const youtubeId = vtuber.youtube_id
  return (
    <article className="vtuber-card">
      <div className="vtuber-card-top">
        <div className="vtuber-avatar">{getInitials(vtuber.name)}</div>
        {vtuber.favorite && <span className="favorite-indicator" title="お気に入り"><Heart size={14} fill="currentColor" /></span>}
      </div>
      <div className="vtuber-card-info">
        <h3>{vtuber.name}</h3>
        {vtuber.group && <p className="vtuber-group">{vtuber.group}</p>}
      </div>
      <div className="vtuber-card-links">
        {twitterId && <a href={'https://x.com/' + encodeURIComponent(twitterId)} target="_blank" rel="noreferrer">X <ExternalLink size={13} /></a>}
        {youtubeId && <a href={'https://www.youtube.com/channel/' + encodeURIComponent(youtubeId)} target="_blank" rel="noreferrer"><Youtube size={14} /> YouTube <ExternalLink size={13} /></a>}
      </div>
    </article>
  )
}
