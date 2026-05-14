import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

export default function Goals() {
  const [goals, setGoals] = useState([])
  const [interest, setInterest] = useState('')
  const [loading, setLoading] = useState(false)
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    axios.get('http://localhost:5000/api/goals', { headers }).then(r => setGoals(r.data))
  }, [])

  const generate = async () => {
    if (!interest.trim()) return
    setLoading(true)
    const res = await axios.post('http://localhost:5000/api/goals/generate', { interest }, { headers })
    setGoals(prev => [...prev, res.data])
    setInterest('')
    setLoading(false)
  }

  const remove = async (id) => {
    await axios.delete(`http://localhost:5000/api/goals/${id}`, { headers })
    setGoals(goals.filter(g => g._id !== id))
  }

  const catColor = { Learning:'#3b82f6', Practice:'#8b5cf6', Building:'#22c55e', Portfolio:'#f59e0b', Exercise:'#ef4444', Health:'#22c55e', Activity:'#06b6d4', Reflection:'#64748b', Nutrition:'#f97316', Recovery:'#6366f1', Community:'#ec4899', Goals:'#14b8a6' }

  return (
    <div style={{ maxWidth:580, margin:'0 auto', padding:'2rem 1rem', fontFamily:'Segoe UI,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <h2 style={{ fontSize:20, fontWeight:600 }}>Goals & Habits</h2>
        <Link to="/dashboard" style={{ fontSize:13, color:'#555', textDecoration:'none', padding:'7px 14px', border:'0.5px solid #ddd', borderRadius:8 }}>← Back</Link>
      </div>

      <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
        <p style={{ fontSize:13, color:'#555', marginBottom:10 }}>Type your interest or goal and we will generate a set of daily habits for you.</p>
        <div style={{ display:'flex', gap:8 }}>
          <input value={interest} onChange={e => setInterest(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && generate()}
            placeholder="e.g. become a developer, learn guitar, get fit..."
            style={{ flex:1, padding:'10px 14px', borderRadius:8, border:'0.5px solid #ddd', fontSize:14, fontFamily:'inherit', outline:'none' }} />
          <button onClick={generate} disabled={loading}
            style={{ padding:'10px 18px', background:'#1a1a1a', color:'#fff', borderRadius:8, border:'none', cursor:'pointer', fontSize:14, fontWeight:500, opacity:loading?0.6:1 }}>
            {loading ? '...' : 'Generate'}
          </button>
        </div>
      </div>

      {goals.map(goal => (
        <div key={goal._id} style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
            <div>
              <div style={{ fontSize:14, fontWeight:600 }}>{goal.interest}</div>
              <div style={{ fontSize:12, color:'#aaa', marginTop:2 }}>{goal.habits.length} habits generated</div>
            </div>
            <button onClick={() => remove(goal._id)}
              style={{ background:'transparent', border:'0.5px solid #eee', borderRadius:6, padding:'4px 10px', cursor:'pointer', color:'#ccc', fontSize:12 }}>Remove</button>
          </div>
          {goal.habits.map((h, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom: i < goal.habits.length-1 ? '0.5px solid #f5f5f5' : 'none' }}>
              <span style={{ fontSize:10, padding:'2px 8px', borderRadius:20, background: (catColor[h.category]||'#aaa')+'20', color: catColor[h.category]||'#aaa', flexShrink:0, fontWeight:600 }}>{h.category}</span>
              <span style={{ flex:1, fontSize:13, color:'#444' }}>{h.text}</span>
              <span style={{ fontSize:11, color:'#bbb', flexShrink:0 }}>{h.frequency}</span>
            </div>
          ))}
        </div>
      ))}

      {goals.length === 0 && (
        <div style={{ textAlign:'center', color:'#ccc', padding:'3rem 0' }}>
          <p style={{ fontSize:14 }}>No goals yet. Enter an interest above to get started.</p>
        </div>
      )}
    </div>
  )
}