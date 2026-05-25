import { useEffect } from 'react'

const API = import.meta.env.VITE_API_URL || ''

export default function LoginPage() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('error') === 'auth_denied') {}
  }, [])

  return (
    <div style={styles.page}>
      <div style={styles.noise} />

      <div style={styles.left}>
        <div style={styles.badge}>AI-POWERED</div>
        <h1 style={styles.headline}>
          Protect your<br />
          <span style={styles.headlineAccent}>online reputation</span>
        </h1>
        <p style={styles.sub}>
          Detect fake and harmful reviews, analyze them with AI,
          and submit an appeal to Google in one click.
        </p>

        <div style={styles.stats}>
          <Stat number="94%" label="Detection rate" />
          <Stat number="3 sec" label="Per review analysis" />
          <Stat number="Free" label="To get started" />
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.logo}>
            <StarIcon />
            <span style={styles.logoText}>Review Appeal</span>
          </div>

          <h2 style={styles.cardTitle}>Welcome back</h2>
          <p style={styles.cardSub}>Sign in to manage and appeal your Google reviews</p>

          <a href={`${API}/auth/google`} style={styles.googleBtn}>
            <GoogleIcon />
            <span>Continue with Google</span>
          </a>

          <p style={styles.terms}>
            By signing in you agree to our Terms of Service and Privacy Policy.
            We only request access to your Google Business account.
          </p>

          <div style={styles.features}>
            <Feature icon="🔒" text="Secure access via OAuth 2.0" />
            <Feature icon="🤖" text="Analysis powered by Claude AI" />
            <Feature icon="⚡" text="Automated appeal submission to Google" />
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ number, label }) {
  return (
    <div style={styles.statItem}>
      <span style={styles.statNumber}>{number}</span>
      <span style={styles.statLabel}>{label}</span>
    </div>
  )
}

function Feature({ icon, text }) {
  return (
    <div style={styles.featureItem}>
      <span>{icon}</span>
      <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{text}</span>
    </div>
  )
}

function StarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--accent)" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'stretch',
    position: 'relative',
    overflow: 'hidden',
    direction: 'ltr',
  },
  noise: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `radial-gradient(ellipse 80% 60% at 20% 40%, rgba(79,124,255,0.08) 0%, transparent 60%),
                      radial-gradient(ellipse 60% 50% at 80% 80%, rgba(79,124,255,0.05) 0%, transparent 50%)`,
    pointerEvents: 'none',
    zIndex: 0,
  },
  left: {
    flex: '1 1 55%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '80px 64px',
    position: 'relative',
    zIndex: 1,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 12px',
    background: 'var(--accent-bg)',
    border: '1px solid rgba(79,124,255,0.3)',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '600',
    letterSpacing: '0.08em',
    color: 'var(--accent)',
    marginBottom: '32px',
    width: 'fit-content',
  },
  headline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(40px, 5vw, 64px)',
    fontWeight: '400',
    lineHeight: '1.15',
    color: 'var(--text-primary)',
    marginBottom: '20px',
  },
  headlineAccent: {
    color: 'var(--accent)',
  },
  sub: {
    fontSize: '17px',
    color: 'var(--text-secondary)',
    lineHeight: '1.7',
    maxWidth: '420px',
    marginBottom: '48px',
  },
  stats: {
    display: 'flex',
    gap: '40px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  statNumber: {
    fontSize: '28px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  statLabel: {
    fontSize: '13px',
    color: 'var(--text-muted)',
  },
  right: {
    flex: '0 0 440px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 40px 40px 0',
    position: 'relative',
    zIndex: 1,
  },
  card: {
    width: '100%',
    maxWidth: '380px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '36px',
    boxShadow: 'var(--shadow-lg)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '28px',
  },
  logoText: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  cardTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '8px',
  },
  cardSub: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    marginBottom: '28px',
    lineHeight: '1.5',
  },
  googleBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    width: '100%',
    padding: '13px 20px',
    background: '#fff',
    color: '#1a1a1a',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    textDecoration: 'none',
    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
  },
  terms: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    textAlign: 'center',
    lineHeight: '1.6',
    margin: '16px 0 24px',
  },
  features: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    borderTop: '1px solid var(--border)',
    paddingTop: '20px',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
}
