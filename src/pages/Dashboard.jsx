import { useState, useEffect } from 'react'

const API = import.meta.env.VITE_API_URL || ''

const REASON_LABELS = {
  SPAM: 'Spam',
  FAKE: 'Fake review',
  IRRELEVANT: 'Irrelevant',
  HARASSMENT: 'Harassment',
  PRIVATE_INFO: 'Private info',
}

const CONFIDENCE_COLORS = {
  HIGH: 'var(--success)',
  MEDIUM: 'var(--warning)',
  LOW: 'var(--danger)',
}

function authHeaders() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default function Dashboard({ user, setUser }) {
  const [locations, setLocations] = useState([])
  const [selectedLocation, setSelectedLocation] = useState('')
  const [threshold, setThreshold] = useState(3)
  const [reviews, setReviews] = useState([])
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [analyses, setAnalyses] = useState({})
  const [analyzing, setAnalyzing] = useState({})
  const [appealing, setAppealing] = useState({})
  const [appealed, setAppealed] = useState({})
  const [tab, setTab] = useState('reviews')
  const [history, setHistory] = useState([])
  const [locError, setLocError] = useState(null)

  useEffect(() => {
    fetch(`${API}/api/locations`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => {
        if (data.locations) setLocations(data.locations)
        else setLocError(data.detail || 'Failed to load businesses')
      })
      .catch(() => setLocError('Network error'))
  }, [])

  function loadReviews() {
    if (!selectedLocation) return
    setLoadingReviews(true)
    setReviews([])
    fetch(`${API}/api/reviews?locationName=${encodeURIComponent(selectedLocation)}&threshold=${threshold}`, {
      headers: authHeaders()
    })
      .then(r => r.json())
      .then(data => {
        setReviews(data.reviews || [])
        setLoadingReviews(false)
      })
      .catch(() => setLoadingReviews(false))
  }

  function loadHistory() {
    fetch(`${API}/api/appeals/history`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => setHistory(data.appeals || []))
  }

  function handleTabChange(t) {
    setTab(t)
    if (t === 'history') loadHistory()
  }

  async function analyzeReview(review) {
    setAnalyzing(prev => ({ ...prev, [review.reviewId]: true }))
    try {
      const res = await fetch(`${API}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ reviewText: review.text, rating: review.rating, reviewId: review.reviewId })
      })
      const data = await res.json()
      if (data.analysis) {
        setAnalyses(prev => ({ ...prev, [review.reviewId]: data.analysis }))
      }
    } finally {
      setAnalyzing(prev => ({ ...prev, [review.reviewId]: false }))
    }
  }

  async function submitAppeal(review) {
    const analysis = analyses[review.reviewId]
    if (!analysis) return
    setAppealing(prev => ({ ...prev, [review.reviewId]: true }))
    try {
      await fetch(`${API}/api/appeal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          locationName: selectedLocation,
          reviewId: review.reviewId,
          reason: analysis.reason
        })
      })
      setAppealed(prev => ({ ...prev, [review.reviewId]: true }))
    } finally {
      setAppealing(prev => ({ ...prev, [review.reviewId]: false }))
    }
  }

  async function logout() {
    await fetch(`${API}/auth/logout`, { method: 'POST', headers: authHeaders() })
    localStorage.removeItem('token')
    setUser(null)
  }

  const flaggedReviews = reviews.filter(r => r.flagged)
  const cleanReviews = reviews.filter(r => !r.flagged)

  return (
    <div style={s.page}>
      <aside style={s.sidebar}>
        <div style={s.sidebarTop}>
          <div style={s.logo}>
            <StarIcon />
            <span style={s.logoText}>Review Appeal</span>
          </div>
          <nav style={s.nav}>
            <button style={{ ...s.navItem, ...(tab === 'reviews' ? s.navItemActive : {}) }}
              onClick={() => handleTabChange('reviews')}>
              <span>⭐</span> Reviews
            </button>
            <button style={{ ...s.navItem, ...(tab === 'history' ? s.navItemActive : {}) }}
              onClick={() => handleTabChange('history')}>
              <span>📋</span> History
            </button>
          </nav>
        </div>
        <div style={s.sidebarBottom}>
          <div style={s.userInfo}>
            <div style={s.avatar}>{user?.name?.[0] || '?'}</div>
            <div>
              <p style={s.userName}>{user?.name}</p>
              <p style={s.userEmail}>{user?.email}</p>
            </div>
          </div>
          <button style={s.logoutBtn} onClick={logout}>Sign out</button>
        </div>
      </aside>

      <main style={s.main}>
        {tab === 'reviews' && (
          <>
            <div style={s.header}>
              <div>
                <h1 style={s.pageTitle}>Google Reviews</h1>
                <p style={s.pageSubtitle}>Analyze and appeal harmful reviews</p>
              </div>
              {reviews.length > 0 && (
                <div style={s.statsRow}>
                  <StatBadge value={reviews.length} label="Total" color="var(--text-secondary)" />
                  <StatBadge value={flaggedReviews.length} label="Flagged" color="var(--danger)" />
                  <StatBadge value={Object.keys(analyses).length} label="Analyzed" color="var(--accent)" />
                </div>
              )}
            </div>

            <div style={s.controls}>
              <div style={s.controlGroup}>
                <label style={s.label}>Business</label>
                {locError ? (
                  <p style={{ color: 'var(--danger)', fontSize: '13px' }}>{locError}</p>
                ) : (
                  <select style={s.select} value={selectedLocation}
                    onChange={e => setSelectedLocation(e.target.value)}>
                    <option value="">-- Select business --</option>
                    {locations.map(loc => (
                      <option key={loc.name} value={loc.name}>{loc.title}</option>
                    ))}
                  </select>
                )}
              </div>
              <div style={s.controlGroup}>
                <label style={s.label}>Star threshold — show reviews up to {threshold} ⭐</label>
                <div style={s.sliderRow}>
                  <span style={s.sliderLabel}>1</span>
                  <input type="range" min="1" max="4" step="1" value={threshold}
                    onChange={e => setThreshold(Number(e.target.value))}
                    style={s.slider} />
                  <span style={s.sliderLabel}>4</span>
                </div>
              </div>
              <button style={s.loadBtn} onClick={loadReviews}
                disabled={!selectedLocation || loadingReviews}>
                {loadingReviews ? 'Loading...' : 'Load reviews'}
              </button>
            </div>

            {loadingReviews && (
              <div style={s.center}><div style={s.spinner} /></div>
            )}

            {!loadingReviews && reviews.length > 0 && (
              <div style={s.reviewsList}>
                {flaggedReviews.length > 0 && (
                  <SectionHeader title={`⚠️ Reviews to handle (${flaggedReviews.length})`} color="var(--danger)" />
                )}
                {flaggedReviews.map(review => (
                  <ReviewCard key={review.reviewId} review={review}
                    analysis={analyses[review.reviewId]}
                    analyzing={analyzing[review.reviewId]}
                    appealing={appealing[review.reviewId]}
                    appealed={appealed[review.reviewId]}
                    onAnalyze={() => analyzeReview(review)}
                    onAppeal={() => submitAppeal(review)} />
                ))}
                {cleanReviews.length > 0 && (
                  <SectionHeader title={`✅ Clean reviews (${cleanReviews.length})`} color="var(--success)" />
                )}
                {cleanReviews.map(review => (
                  <ReviewCard key={review.reviewId} review={review}
                    analysis={analyses[review.reviewId]}
                    analyzing={analyzing[review.reviewId]}
                    appealing={appealing[review.reviewId]}
                    appealed={appealed[review.reviewId]}
                    onAnalyze={() => analyzeReview(review)}
                    onAppeal={() => submitAppeal(review)} />
                ))}
              </div>
            )}

            {!loadingReviews && reviews.length === 0 && selectedLocation && (
              <div style={s.empty}>
                <p style={{ fontSize: '40px' }}>🎉</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>No reviews below the selected threshold</p>
              </div>
            )}
          </>
        )}

        {tab === 'history' && (
          <>
            <div style={s.header}>
              <div>
                <h1 style={s.pageTitle}>Appeal History</h1>
                <p style={s.pageSubtitle}>All appeals submitted to Google</p>
              </div>
            </div>
            {history.length === 0 ? (
              <div style={s.empty}>
                <p style={{ fontSize: '40px' }}>📋</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>No appeals submitted yet</p>
              </div>
            ) : (
              <div style={s.reviewsList}>
                {history.map(appeal => (
                  <HistoryCard key={appeal.id} appeal={appeal} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

function ReviewCard({ review, analysis, analyzing, appealing, appealed, onAnalyze, onAppeal }) {
  return (
    <div style={{ ...s.card, ...(review.flagged ? s.cardFlagged : {}) }}>
      <div style={s.cardHeader}>
        <div style={s.reviewerInfo}>
          <div style={s.reviewerAvatar}>{review.reviewer[0]}</div>
          <div>
            <p style={s.reviewerName}>{review.reviewer}</p>
            <p style={s.reviewDate}>{new Date(review.createTime).toLocaleDateString('en-US')}</p>
          </div>
        </div>
        <Stars rating={review.rating} />
      </div>
      <p style={s.reviewText}>{review.text}</p>
      {analysis && (
        <div style={s.analysisBox}>
          <div style={s.analysisHeader}>
            <span style={{ ...s.reasonBadge, color: 'var(--accent)', background: 'var(--accent-bg)' }}>
              {REASON_LABELS[analysis.reason] || analysis.reason}
            </span>
            <span style={{ ...s.confidenceBadge, color: CONFIDENCE_COLORS[analysis.confidence] }}>
              Confidence: {analysis.confidence}
            </span>
          </div>
          <p style={s.analysisText}>{analysis.explanation_he}</p>
          <div style={s.appealTextBox}>
            <p style={s.appealTextLabel}>Appeal text for Google:</p>
            <p style={s.appealText}>{analysis.appeal_text}</p>
          </div>
        </div>
      )}
      {!appealed && (
        <div style={s.cardActions}>
          {!analysis && (
            <button style={s.analyzeBtn} onClick={onAnalyze} disabled={analyzing}>
              {analyzing ? '⏳ Analyzing...' : '🤖 Analyze with AI'}
            </button>
          )}
          {analysis && (
            <button style={s.appealBtn} onClick={onAppeal} disabled={appealing}>
              {appealing ? '⏳ Submitting...' : '🚀 Submit appeal to Google'}
            </button>
          )}
        </div>
      )}
      {appealed && (
        <div style={s.appealedBadge}>✅ Appeal submitted successfully</div>
      )}
    </div>
  )
}

function HistoryCard({ appeal }) {
  return (
    <div style={s.card}>
      <div style={s.cardHeader}>
        <div>
          <span style={{ ...s.reasonBadge, color: 'var(--accent)', background: 'var(--accent-bg)' }}>
            {REASON_LABELS[appeal.reason] || appeal.reason}
          </span>
        </div>
        <Stars rating={appeal.rating} />
      </div>
      <p style={s.reviewText}>{appeal.review_text}</p>
      <div style={s.historyMeta}>
        <span style={{ color: appeal.status === 'submitted' ? 'var(--success)' : 'var(--warning)', fontSize: '13px' }}>
          {appeal.status === 'submitted' ? '✅ Submitted' : appeal.status === 'analyzed' ? '🔍 Analyzed' : appeal.status}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
          {new Date(appeal.submitted_at).toLocaleDateString('en-US')}
        </span>
      </div>
    </div>
  )
}

function Stars({ rating }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= rating ? 'var(--star-color)' : 'var(--border-hover)', fontSize: '16px' }}>★</span>
      ))}
    </div>
  )
}

function SectionHeader({ title, color }) {
  return <div style={{ ...s.sectionHeader, color }}>{title}</div>
}

function StatBadge({ value, label, color }) {
  return (
    <div style={s.statBadge}>
      <span style={{ ...s.statValue, color }}>{value}</span>
      <span style={s.statLabel2}>{label}</span>
    </div>
  )
}

function StarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--accent)">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

const s = {
  page: { display: 'flex', height: '100vh', direction: 'ltr', overflow: 'hidden' },
  sidebar: { width: '220px', flexShrink: 0, background: 'var(--bg-card)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px 16px' },
  sidebarTop: { display: 'flex', flexDirection: 'column', gap: '32px' },
  logo: { display: 'flex', alignItems: 'center', gap: '8px', padding: '0 8px' },
  logoText: { fontWeight: '600', fontSize: '15px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '4px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: 'var(--radius-md)', border: 'none', background: 'transparent', color: 'var(--text-secondary)', fontSize: '14px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' },
  navItemActive: { background: 'var(--accent-bg)', color: 'var(--accent)' },
  sidebarBottom: { display: 'flex', flexDirection: 'column', gap: '12px' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-bg)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', fontSize: '14px', flexShrink: 0 },
  userName: { fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' },
  userEmail: { fontSize: '11px', color: 'var(--text-muted)' },
  logoutBtn: { padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', fontSize: '13px', cursor: 'pointer', textAlign: 'center' },
  main: { flex: 1, overflowY: 'auto', padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: '24px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  pageTitle: { fontSize: '26px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' },
  pageSubtitle: { fontSize: '14px', color: 'var(--text-muted)' },
  statsRow: { display: 'flex', gap: '20px', alignItems: 'center' },
  statBadge: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  statValue: { fontSize: '22px', fontWeight: '700', lineHeight: 1 },
  statLabel2: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' },
  controls: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', gap: '24px', alignItems: 'flex-end', flexWrap: 'wrap' },
  controlGroup: { display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, minWidth: '180px' },
  label: { fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '500' },
  select: { padding: '10px 12px', background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', fontSize: '14px' },
  sliderRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  slider: { flex: 1, accentColor: 'var(--accent)' },
  sliderLabel: { fontSize: '13px', color: 'var(--text-muted)', minWidth: '12px', textAlign: 'center' },
  loadBtn: { padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: '14px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 },
  reviewsList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  sectionHeader: { fontSize: '14px', fontWeight: '600', padding: '8px 0 4px', borderBottom: '1px solid var(--border)' },
  card: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px' },
  cardFlagged: { borderColor: 'rgba(240, 68, 56, 0.25)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  reviewerInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  reviewerAvatar: { width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-input)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' },
  reviewerName: { fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' },
  reviewDate: { fontSize: '12px', color: 'var(--text-muted)' },
  reviewText: { fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' },
  analysisBox: { background: 'rgba(79,124,255,0.05)', border: '1px solid rgba(79,124,255,0.15)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' },
  analysisHeader: { display: 'flex', gap: '10px', alignItems: 'center' },
  reasonBadge: { padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  confidenceBadge: { fontSize: '12px', fontWeight: '500' },
  analysisText: { fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' },
  appealTextBox: { background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '12px' },
  appealTextLabel: { fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: '500' },
  appealText: { fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', fontStyle: 'italic' },
  cardActions: { display: 'flex', gap: '10px' },
  analyzeBtn: { padding: '8px 18px', background: 'var(--accent-bg)', color: 'var(--accent)', border: '1px solid rgba(79,124,255,0.3)', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  appealBtn: { padding: '8px 18px', background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  appealedBadge: { fontSize: '13px', color: 'var(--success)', fontWeight: '500' },
  historyMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  center: { display: 'flex', justifyContent: 'center', padding: '60px 0' },
  spinner: { width: '32px', height: '32px', border: '3px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '80px 0' },
}
