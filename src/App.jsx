import { useState } from 'react'
import './App.css'

const initialResponses = [
  { id: 1, name: 'Maya Chen', date: 'Aug 28, 2026', completed: true, highlight: 'A new coral reef restoration project is bringing back marine life along the Florida Keys.', submittedAt: '8:42 AM' },
  { id: 2, name: 'Jordan Ellis', date: 'Aug 28, 2026', completed: true, highlight: 'Scientists found a way to make clean energy from a common type of algae.', submittedAt: '8:27 AM' },
  { id: 3, name: 'Sofia Martinez', date: 'Aug 28, 2026', completed: true, highlight: 'A community in Detroit opened its first free neighborhood grocery store.', submittedAt: '7:56 AM' },
  { id: 4, name: 'Liam Patel', date: 'Aug 28, 2026', completed: false, highlight: 'No highlight submitted', submittedAt: '—' },
  { id: 5, name: 'Avery Williams', date: 'Aug 28, 2026', completed: true, highlight: 'The Artemis team shared new images from its next moon mission.', submittedAt: '7:31 AM' },
]

const today = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date())

function App() {
  const [view, setView] = useState('student')
  const [name, setName] = useState('')
  const [completed, setCompleted] = useState('yes')
  const [highlight, setHighlight] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [responses, setResponses] = useState(initialResponses)
  const [studentFilter, setStudentFilter] = useState('All students')

  const submitCheckin = (event) => {
    event.preventDefault()
    if (!name.trim() || !highlight.trim()) return
    setResponses((current) => [{ id: Date.now(), name: name.trim(), date: today, completed: completed === 'yes', highlight: highlight.trim(), submittedAt: 'Just now' }, ...current])
    setSubmitted(true)
  }

  const visibleResponses = studentFilter === 'All students' ? responses : responses.filter((response) => response.name === studentFilter)
  const completedCount = responses.filter((response) => response.completed).length

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView('student')} aria-label="Go to student check-in"><span className="brand-mark">BY</span><span><strong>BUILT YOUNG MONEY LAB</strong></span></button>
        <nav className="main-nav" aria-label="Main navigation"><button className={view === 'student' ? 'active' : ''} onClick={() => setView('student')}>Student check-in</button><button className={view === 'admin' ? 'active' : ''} onClick={() => setView('admin')}>Admin portal</button></nav>
        <span className="date-pill">Friday, Aug 28</span>
      </header>
      {view === 'student' ? <main className="student-page"><section className="student-intro"><p className="eyebrow">Welcome, teen investors</p><h1>What’s Going On in the Market?</h1><p className="intro-copy">Daily News check-in for you. Please review today’s news update and respond with “Yes” or “No.” Choose “Yes” once you have finished reviewing today’s news.</p><div className="source-list"><a href="https://www.morningbrew.com/" target="_blank" rel="noreferrer"><span><strong>Morning Brew</strong><small>Your quick daily read</small></span><span className="arrow">↗</span></a><a href="https://www.cnbc.com/newsletter/morning-squawk/" target="_blank" rel="noreferrer"><span><strong>CNBC Morning Squawk</strong><small>News to start your day</small></span><span className="arrow">↗</span></a></div></section><section className="checkin-card">{submitted ? <div className="success-state"><span className="success-icon">✓</span><p className="eyebrow">Check-in received</p><h2>Thanks for showing up,<br /><em>{name.split(' ')[0]}.</em></h2><p>Your perspective makes our classroom conversation stronger.</p><button className="secondary-button" onClick={() => { setSubmitted(false); setName(''); setHighlight('') }}>Submit another</button></div> : <form onSubmit={submitCheckin}><div className="card-heading"><span className="step">01</span><div><p className="eyebrow">Start here</p><h2>Today’s check-in</h2></div><span className="spark">✦</span></div><label>Full name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Type your name" required /></label><fieldset><legend>Did you finish today’s news?</legend><div className="radio-row"><label className={completed === 'yes' ? 'selected' : ''}><input type="radio" name="completed" value="yes" checked={completed === 'yes'} onChange={(event) => setCompleted(event.target.value)} />Yes</label><label className={completed === 'no' ? 'selected' : ''}><input type="radio" name="completed" value="no" checked={completed === 'no'} onChange={(event) => setCompleted(event.target.value)} />No</label></div></fieldset><label>Tell us one piece of news that is worth highlighting<textarea value={highlight} onChange={(event) => setHighlight(event.target.value)} placeholder="What caught your attention?" rows="4" required /></label><div className="form-footer"><span className="required-note">All fields are required</span><button className="primary-button" type="submit">Submit check-in <span>→</span></button></div></form>}</section></main> : !adminAuthenticated ? <main className="student-page admin-login-page"><section className="student-intro"><p className="eyebrow">Young News / Admin</p><h1>Keep the<br /><em>conversation</em><br />moving.</h1><p className="intro-copy">A quiet place to see who checked in and what stories are shaping the room.</p></section><section className="checkin-card"><form onSubmit={(event) => { event.preventDefault(); setAdminAuthenticated(true) }}><div className="card-heading"><span className="step">00</span><div><p className="eyebrow">Secure access</p><h2>Admin login</h2></div><span className="spark">✦</span></div><label>Email address<input type="email" placeholder="you@youngnews.org" required /></label><label>Password<input type="password" placeholder="Enter your password" required /></label><div className="form-footer"><span className="required-note">Authorized staff only</span><button className="primary-button" type="submit">Log in <span>→</span></button></div></form></section></main> : <main className="admin-page"><div className="admin-heading"><div><p className="eyebrow">Overview / Friday, Aug 28</p><h1>Good morning, <em>admin.</em></h1></div><button className="primary-button export-button">↓ Export CSV</button></div><section className="stats-grid"><div className="stat-card peach"><span className="stat-label">Today’s submissions</span><strong>{responses.length}</strong><span className="stat-caption">of 5 expected</span></div><div className="stat-card mint"><span className="stat-label">Completion rate</span><strong>{Math.round((completedCount / responses.length) * 100)}<small>%</small></strong><span className="stat-caption"><span className="trend">↗ 12%</span> from yesterday</span></div><div className="stat-card cream"><span className="stat-label">Students completed</span><strong>{completedCount}</strong><span className="stat-caption">Nice work, team</span></div><div className="stat-card lavender"><span className="stat-label">Students pending</span><strong>{responses.length - completedCount}</strong><span className="stat-caption">Needs a nudge</span></div></section><section className="responses-section"><div className="section-title"><div><p className="eyebrow">Live responses</p><h2>Student check-ins</h2></div><span className="live-dot">● Live</span></div><div className="filter-row"><label>Date <select><option>Today, Aug 28</option><option>Yesterday, Aug 27</option></select></label><label>Student <select value={studentFilter} onChange={(event) => setStudentFilter(event.target.value)}><option>All students</option>{[...new Set(responses.map((response) => response.name))].map((student) => <option key={student}>{student}</option>)}</select></label><span className="response-count">{visibleResponses.length} responses</span></div><div className="table-wrap"><table><thead><tr><th>Name</th><th>Date</th><th>Completed</th><th>News highlight</th><th>Submitted at</th></tr></thead><tbody>{visibleResponses.map((response) => <tr key={response.id}><td><span className="avatar">{response.name.split(' ').map((part) => part[0]).join('')}</span><strong>{response.name}</strong></td><td>{response.date}</td><td><span className={`status ${response.completed ? 'done' : 'pending'}`}>{response.completed ? 'Completed' : 'Pending'}</span></td><td className="highlight-cell">{response.highlight}</td><td>{response.submittedAt}</td></tr>)}</tbody></table></div></section></main>}
      <footer><span>Young News Check-in</span><span>Built for better conversations.</span></footer>
    </div>
  )
}

export default App
