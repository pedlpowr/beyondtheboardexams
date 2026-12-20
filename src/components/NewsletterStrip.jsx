import { useState } from 'react'
import { subscribeNewsletter } from '../utils/klaviyo'

export default function NewsletterStrip({ source = 'newsletter' }) {
  const [firstName, setFirstName] = useState(() => localStorage.getItem('rmt_name') ?? '')
  const [email, setEmail]         = useState(() => localStorage.getItem('rmt_email') ?? '')
  const [status, setStatus]       = useState('idle')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || status === 'loading') return
    setStatus('loading')
    try {
      await subscribeNewsletter(email, firstName, source)
      localStorage.setItem('rmt_email', email)
      if (firstName) localStorage.setItem('rmt_name', firstName)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="nl-strip">
        <p className="nl-success">You're in — watch for practical guides in your inbox.</p>
      </div>
    )
  }

  return (
    <div className="nl-strip">
      <div className="nl-strip-inner">
        <div className="nl-strip-copy">
          <p className="nl-strip-heading">Get practical guides in your inbox.</p>
          <p className="nl-strip-sub">New content for BC RMTs — no noise, unsubscribe any time.</p>
        </div>
        <form onSubmit={handleSubmit} className="nl-form">
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={e => setFirstName(e.target.value)}
            className="nl-input"
          />
          <input
            type="email"
            required
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="nl-input"
          />
          <button
            type="submit"
            className="nl-btn"
            disabled={status === 'loading' || !email}
          >
            {status === 'loading' ? 'Subscribing…' : 'Subscribe'}
          </button>
        </form>
        {status === 'error' && <p className="nl-error">Something went wrong — please try again.</p>}
      </div>
    </div>
  )
}
