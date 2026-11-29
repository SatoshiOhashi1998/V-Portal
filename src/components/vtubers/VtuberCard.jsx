import { useState } from 'react'
import { ExternalLink, Heart, MessageCircle, Play } from 'lucide-react'
import { Link } from 'react-router-dom'

function getInitials(name = '') {
  return [...name].slice(0, 2).join('')
}

export default function VtuberCard({ vtuber }) {
  const [imageFailed, setImageFailed] = useState(false)
  const hasX = Boolean(vtuber.twitter_id?.trim())
  const hasYouTube = Boolean(vtuber.youtube_id?.trim())
  const avatarUrl = vtuber.youtube_thumbnail

  return (
    <article className="vtuber-card">
      <div className="vtuber-card-top">
        <div className="vtuber-avatar">
          {avatarUrl && !imageFailed ? (
            <img
              src={avatarUrl}
              alt={`${vtuber.name}のYouTubeチャンネルアイコン`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            getInitials(vtuber.name)
          )}
        </div>
        {vtuber.favorite && <span className="favorite-indicator" title="お気に入り"><Heart size={14} fill="currentColor" /></span>}
      </div>
      <div className="vtuber-card-info">
        <h3>{vtuber.name}</h3>
        {vtuber.group && <p className="vtuber-group">{vtuber.group}</p>}
      </div>
      <div className="vtuber-card-links">
        {hasYouTube && <Link to={`/vtubers/${encodeURIComponent(vtuber.id)}/youtube`}><Play size={14} /> YouTube</Link>}
        {hasX && <Link to={`/vtubers/${encodeURIComponent(vtuber.id)}/x`}><MessageCircle size={14} /> X</Link>}
        {hasYouTube && <a href={vtuber.youtube_id.startsWith('http') ? vtuber.youtube_id : vtuber.youtube_id.startsWith('@') ? `https://www.youtube.com/${vtuber.youtube_id}` : `https://www.youtube.com/channel/${encodeURIComponent(vtuber.youtube_id)}`} target="_blank" rel="noreferrer" aria-label="YouTubeを新しいタブで開く"><ExternalLink size={13} /></a>}
      </div>
    </article>
  )
}
