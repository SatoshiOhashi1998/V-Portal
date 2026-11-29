import { ArrowUpRight, Radio, Video } from 'lucide-react'

export function HomePage() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="V-Portal home">
          <span className="brand-mark">V</span>
          <span>V-Portal</span>
        </a>
        <span className="topbar-caption">PERSONAL VTUBER PORTAL</span>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR FAVORITE, IN ONE PLACE</p>
        <h1>Welcome to <span>V-Portal.</span></h1>
        <p className="hero-description">
          Your personal space to discover and keep up with your favorite VTubers.
        </p>
        <div className="status-row">
          <span><Radio size={16} /> Portal initialized</span>
          <span><Video size={16} /> Video library coming soon</span>
        </div>
      </section>

      <section className="getting-started">
        <div>
          <p className="eyebrow">GETTING STARTED</p>
          <h2>Your portal starts here.</h2>
          <p>Next, we’ll connect this interface to the PersonalHub API.</p>
        </div>
        <ArrowUpRight size={22} aria-hidden="true" />
      </section>

      <footer>V-Portal <span>·</span> Personal VTuber Portal</footer>
    </main>
  )
}
