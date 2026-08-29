import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const todayKey = new Date().toISOString().slice(0, 10)

const toDisplayDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

const toTimeLabel = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date)
}

const normalizeName = (value = '') => value.trim().toLowerCase()

export function AdminDashboard() {
  const navigate = useNavigate()
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [completionFilter, setCompletionFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState(todayKey)
  const [activeTab, setActiveTab] = useState('responses')

  const fetchResponses = async () => {
    if (!supabase) {
      setError('Supabase is not configured. Add your environment variables to enable admin access.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    let query = supabase.from('daily_checkins').select('*').order('created_at', { ascending: false })

    if (dateFilter) {
      query = query.eq('checkin_date', dateFilter)
    }

    const { data, error: fetchError } = await query

    if (fetchError) {
      setError('Unable to load check-ins.')
      setResponses([])
      setLoading(false)
      return
    }

    setResponses(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => {
    fetchResponses()
  }, [dateFilter])

  const filteredResponses = useMemo(() => {
    const searchValue = searchTerm.trim().toLowerCase()

    return responses.filter((entry) => {
      const matchesSearch = !searchValue || normalizeName(entry.student_name).includes(searchValue)
      const matchesCompletion = completionFilter === 'all'
        || (completionFilter === 'completed' && entry.completed)
        || (completionFilter === 'not-completed' && !entry.completed)

      return matchesSearch && matchesCompletion
    })
  }, [responses, searchTerm, completionFilter])

  const total = filteredResponses.length
  const completed = filteredResponses.filter((entry) => entry.completed).length
  const notCompleted = total - completed
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100)

  const studentSummary = useMemo(() => {
    const map = new Map()

    filteredResponses.forEach((entry) => {
      const key = normalizeName(entry.student_name) || 'unknown'
      const current = map.get(key) || {
        student_name: entry.student_name || 'Unknown',
        total: 0,
        completed: 0,
        notCompleted: 0,
        lastCheckin: entry.created_at,
      }

      current.total += 1
      if (entry.completed) current.completed += 1
      else current.notCompleted += 1

      if (entry.created_at && (!current.lastCheckin || new Date(entry.created_at) > new Date(current.lastCheckin))) {
        current.lastCheckin = entry.created_at
      }

      map.set(key, current)
    })

    return [...map.values()]
      .map((entry) => ({
        ...entry,
        completionRate: entry.total === 0 ? 0 : Math.round((entry.completed / entry.total) * 100),
      }))
      .sort((a, b) => a.student_name.localeCompare(b.student_name, undefined, { sensitivity: 'base' }))
  }, [filteredResponses])

  const handleLogout = async () => {
    if (!supabase) {
      navigate('/admin', { replace: true })
      return
    }

    await supabase.auth.signOut()
    navigate('/admin', { replace: true })
  }

  const exportCsv = () => {
    if (!filteredResponses.length) return

    const rows = filteredResponses.map((entry) => ({
      'Student Name': entry.student_name || 'Unknown',
      Date: toDisplayDate(entry.checkin_date || entry.created_at),
      Completed: entry.completed ? 'Yes' : 'No',
      'News Highlight': entry.news_highlight || '',
      'Submitted At': toTimeLabel(entry.created_at),
    }))

    const headers = ['Student Name', 'Date', 'Completed', 'News Highlight', 'Submitted At']
    const csvRows = [headers, ...rows.map((row) => headers.map((header) => {
      const value = row[header] ?? ''
      const escaped = String(value).replace(/"/g, '""')
      return `"${escaped}"`
    }))]

    const csvContent = csvRows.map((row) => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)
    link.href = url
    link.download = `built-young-checkins-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-dashboard-shell">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">Built Young</p>
          <h1>Daily News Dashboard</h1>
          <p className="dashboard-date">Today: {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}</p>
        </div>

        <button type="button" className="logout-button" onClick={handleLogout}>Logout</button>
      </header>

      {loading ? (
        <div className="empty-state-card"><p>Loading check-ins...</p></div>
      ) : error ? (
        <div className="empty-state-card">
          <p>{error}</p>
          <button type="button" className="secondary-button inline-button" onClick={fetchResponses}>Try again</button>
        </div>
      ) : (
        <>
          <section className="summary-grid">
            <article className="summary-card">
              <span className="summary-label">Today's Responses</span>
              <strong>{total}</strong>
            </article>
            <article className="summary-card summary-card-peach">
              <span className="summary-label">Completed</span>
              <strong>{completed}</strong>
            </article>
            <article className="summary-card summary-card-mint">
              <span className="summary-label">Not Completed</span>
              <strong>{notCompleted}</strong>
            </article>
            <article className="summary-card summary-card-cream">
              <span className="summary-label">Completion Rate</span>
              <strong>{completionRate}%</strong>
            </article>
          </section>

          <section className="response-panel">
            <div className="filter-bar">
              <label className="date-input-wrap">
                <span>Date</span>
                <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
              </label>

              <label className="search-wrap">
                <span>Search</span>
                <input type="text" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search student..." />
              </label>

              <label className="filter-select-wrap">
                <span>Completion</span>
                <select value={completionFilter} onChange={(event) => setCompletionFilter(event.target.value)}>
                  <option value="all">All</option>
                  <option value="completed">Completed</option>
                  <option value="not-completed">Not Completed</option>
                </select>
              </label>

              <button type="button" className="export-button" onClick={exportCsv}>Export CSV</button>
            </div>

            <div className="tab-bar" role="tablist" aria-label="Dashboard tabs">
              <button type="button" className={activeTab === 'responses' ? 'tab-button active' : 'tab-button'} onClick={() => setActiveTab('responses')}>
                Responses
              </button>
              <button type="button" className={activeTab === 'summary' ? 'tab-button active' : 'tab-button'} onClick={() => setActiveTab('summary')}>
                Student Summary
              </button>
            </div>

            {activeTab === 'responses' ? (
              filteredResponses.length === 0 ? (
                <div className="empty-state-card">
                  <p>No check-ins found.</p>
                  <small>Student responses will appear here after they submit today’s Daily News Check-in.</small>
                </div>
              ) : (
                <>
                  <div className="desktop-table-wrap">
                    <table className="response-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Date</th>
                          <th>Completed</th>
                          <th>News Highlight</th>
                          <th>Submitted At</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredResponses.map((entry) => (
                          <tr key={entry.id}>
                            <td>{entry.student_name || 'Unknown'}</td>
                            <td>{toDisplayDate(entry.checkin_date || entry.created_at)}</td>
                            <td>
                              <span className={entry.completed ? 'status-badge status-yes' : 'status-badge status-no'}>
                                {entry.completed ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="highlight-cell">{entry.news_highlight || '—'}</td>
                            <td>{toTimeLabel(entry.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mobile-cards">
                    {filteredResponses.map((entry) => (
                      <article key={entry.id} className="mobile-response-card">
                        <div className="mobile-top-row">
                          <strong>{entry.student_name || 'Unknown'}</strong>
                          <span className={entry.completed ? 'status-badge status-yes' : 'status-badge status-no'}>
                            {entry.completed ? 'Yes' : 'No'}
                          </span>
                        </div>
                        <p><strong>Date:</strong> {toDisplayDate(entry.checkin_date || entry.created_at)}</p>
                        <p><strong>News Highlight:</strong> {entry.news_highlight || '—'}</p>
                        <p><strong>Submitted At:</strong> {toTimeLabel(entry.created_at)}</p>
                      </article>
                    ))}
                  </div>
                </>
              )
            ) : (
              <div className="summary-table-wrap">
                <table className="response-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Total Check-ins</th>
                      <th>Completed</th>
                      <th>Not Completed</th>
                      <th>Completion Rate</th>
                      <th>Last Check-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentSummary.map((entry) => (
                      <tr key={`${entry.student_name}-${entry.total}`}>
                        <td>{entry.student_name}</td>
                        <td>{entry.total}</td>
                        <td>{entry.completed}</td>
                        <td>{entry.notCompleted}</td>
                        <td>{entry.completionRate}%</td>
                        <td>{toDisplayDate(entry.lastCheckin)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
