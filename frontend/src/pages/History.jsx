import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'

export default function History() {
  const [history, setHistory] = useState({})
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:5000/api/todos/history', { headers }),
      axios.get('http://localhost:5000/api/todos/streak', { headers })
    ]).then(([hRes, sRes]) => {
      setHistory(hRes.data)
      setStreak(sRes.data.streak)
      setLoading(false)
    }).catch(() => navigate('/login'))
  }, [])

  const days = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    days.push({ dateStr, data: history[dateStr] || null })
  }

  const getColor = (data) => {
    if (!data || data.total === 0) return '#f0f0f0'
    const pct = data.completed / data.total
    if (pct === 0) return '#fee2e2'
    if (pct < 0.5) return '#fde68a'
    if (pct < 1) return '#86efac'
    return '#22c55e'
  }

  const totalCompleted = Object.values(history).reduce((s, d) => s + d.completed, 0)
  const totalTasks = Object.values(history).reduce((s, d) => s + d.total, 0)
  const activeDays = Object.values(history).filter(d => d.total > 0).length
  const avgCompletion = activeDays
    ? Math.round((totalCompleted / totalTasks) * 100)
    : 0

  if (loading) return (
    <div style={{ textAlign: 'center', marginTop: 100, color: '#999', fontSize: 14 }}>Loading...</div>
  )

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'Segoe UI, sans-serif' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: 20, fontWeight: 600 }}>30-Day History</h2>
        <Link to="/dashboard" style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>
          ← Back
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginBottom: '1.5rem' }}>
        {[
          { label: 'current streak', value: streak, color: '#f59e0b', suffix: ' days' },
          { label: 'tasks completed', value: totalCompleted, color: '#22c55e' },
          { label: 'active days', value: activeDays, color: '#3b82f6' },
          { label: 'avg completion', value: avgCompletion + '%', color: '#8b5cf6' }
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', border: '0.5px solid #eee', borderRadius: 10, padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: '#aaa', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #eee', borderRadius: 10, padding: '1rem', marginBottom: '1.5rem' }}>
        <p style={{ fontSize: 11, color: '#aaa', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 12 }}>Completion heatmap — last 30 days</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 6 }}>
          {days.map(({ dateStr, data }) => (
            <div
              key={dateStr}
              title={`${dateStr}: ${data ? `${data.completed}/${data.total} tasks` : 'No tasks'}`}
              style={{ aspectRatio: '1', borderRadius: 4, background: getColor(data) }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 12, fontSize: 11, color: '#aaa', alignItems: 'center' }}>
          {[
            { color: '#f0f0f0', label: 'No tasks' },
            { color: '#fee2e2', label: 'Tasks added, none done' },
            { color: '#fde68a', label: 'Less than 50%' },
            { color: '#86efac', label: '50–99%' },
            { color: '#22c55e', label: 'All done' }
          ].map(l => (
            <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: l.color, display: 'inline-block', border: '0.5px solid #ddd' }} />
              {l.label}
            </span>
          ))}
        </div>
      </div>

      <div>
        <p style={{ fontSize: 11, color: '#aaa', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 10 }}>Daily breakdown</p>
        {[...days].reverse().filter(d => d.data && d.data.total > 0).map(({ dateStr, data }) => {
          const pct = Math.round((data.completed / data.total) * 100)
          const label = new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
            weekday: 'short', day: 'numeric', month: 'short'
          })
          return (
            <div key={dateStr} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 8, background: '#fff', border: '0.5px solid #eee', borderRadius: 10 }}>
              <div style={{ width: 85, fontSize: 13, color: '#555', flexShrink: 0 }}>{label}</div>
              <div style={{ flex: 1, background: '#f0f0f0', borderRadius: 20, height: 6, overflow: 'hidden' }}>
                <div style={{ width: `${pct}%`, height: '100%', background: pct === 100 ? '#22c55e' : '#3b82f6', borderRadius: 20 }} />
              </div>
              <div style={{ fontSize: 12, color: '#aaa', width: 65, textAlign: 'right', flexShrink: 0 }}>{data.completed}/{data.total} ({pct}%)</div>
            </div>
          )
        })}
        {days.every(d => !d.data) && (
          <p style={{ color: '#ccc', fontSize: 14, textAlign: 'center', padding: '2rem 0' }}>
            No history yet. Start using the app daily to see your progress here!
          </p>
        )}
      </div>
    </div>
  )
}