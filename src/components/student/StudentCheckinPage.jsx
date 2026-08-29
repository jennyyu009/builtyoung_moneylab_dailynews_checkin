import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const today = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date())

export function StudentCheckinPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [completed, setCompleted] = useState('yes')
  const [highlight, setHighlight] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const submitCheckin = async (event) => {
    event.preventDefault()
    if (!name.trim() || !highlight.trim()) return

    setIsSubmitting(true)
    setSubmitError('')

    const payload = {
      student_name: name.trim(),
      completed: completed === 'yes',
      news_highlight: highlight.trim(),
      checkin_date: new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
    }

    if (supabase) {
      const { error } = await supabase.from('daily_checkins').insert(payload)
      if (error) {
        setSubmitError('Unable to save your response right now. Please try again.')
        setIsSubmitting(false)
        return
      }
    }

    setSubmitted(true)
    setIsSubmitting(false)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => navigate('/')} aria-label="Go to student check-in">
          <span className="brand-mark">BY</span>
          <span><strong>BUILT YOUNG MONEY LAB</strong></span>
        </button>
        <nav className="main-nav" aria-label="Main navigation">
          <button type="button" className="active">Student check-in</button>
          <button type="button" onClick={() => navigate('/admin')}>Admin portal</button>
        </nav>
        <span className="date-pill">{today}</span>
      </header>

      <main className="student-page">
        <section className="student-intro">
          <p className="eyebrow">Welcome, teen investors</p>
          <h1>What’s Going On in the Market?</h1>
          <p className="intro-copy">
            Daily News check-in for you. Please review today’s news update and respond with “Yes” or “No.”
            Choose “Yes” once you have finished reviewing today’s news.
          </p>

          <div className="source-list">
            <a href="https://www.morningbrew.com/" target="_blank" rel="noreferrer">
              <span><strong>Morning Brew</strong><small>Your quick daily read</small></span>
              <span className="arrow">↗</span>
            </a>
            <a href="https://www.cnbc.com/newsletter/morning-squawk/" target="_blank" rel="noreferrer">
              <span><strong>CNBC Morning Squawk</strong><small>News to start your day</small></span>
              <span className="arrow">↗</span>
            </a>
          </div>
        </section>

        <section className="checkin-card">
          {submitted ? (
            <div className="success-state">
              <span className="success-icon">✓</span>
              <p className="eyebrow">Check-in received</p>
              <h2>Thanks for showing up,<br /><em>{name.split(' ')[0]}.</em></h2>
              <p>Your perspective makes our classroom conversation stronger.</p>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setSubmitted(false)
                  setName('')
                  setHighlight('')
                  setCompleted('yes')
                  setSubmitError('')
                }}
              >
                Submit another
              </button>
            </div>
          ) : (
            <form onSubmit={submitCheckin}>
              <div className="card-heading">
                <span className="step">01</span>
                <div>
                  <p className="eyebrow">Start here</p>
                  <h2>Today’s check-in</h2>
                </div>
                <span className="spark">✦</span>
              </div>

              <label>
                Full name
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Type your name" required />
              </label>

              <fieldset>
                <legend>Did you finish today’s news?</legend>
                <div className="radio-row">
                  <label className={completed === 'yes' ? 'selected' : ''}>
                    <input type="radio" name="completed" value="yes" checked={completed === 'yes'} onChange={(event) => setCompleted(event.target.value)} />
                    Yes
                  </label>
                  <label className={completed === 'no' ? 'selected' : ''}>
                    <input type="radio" name="completed" value="no" checked={completed === 'no'} onChange={(event) => setCompleted(event.target.value)} />
                    No
                  </label>
                </div>
              </fieldset>

              <label>
                Tell us one piece of news that is worth highlighting
                <textarea value={highlight} onChange={(event) => setHighlight(event.target.value)} placeholder="What caught your attention?" rows="4" required />
              </label>

              {submitError && <p className="inline-error submit-error">{submitError}</p>}

              <div className="form-footer">
                <span className="required-note">All fields are required</span>
                <button className="primary-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit check-in'} <span>→</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  )
}
