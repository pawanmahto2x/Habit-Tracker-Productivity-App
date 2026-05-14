import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const MOODS = ['great','good','okay','bad','terrible']
const MOOD_EMOJI = { great:'😄', good:'🙂', okay:'😐', bad:'😕', terrible:'😞' }
const MOOD_COLOR = { great:'#22c55e', good:'#86efac', okay:'#fde68a', bad:'#fca5a5', terrible:'#f87171' }

export default function Diary() {
  const [entries, setEntries] = useState([])
  const [content, setContent] = useState('')
  const [mood, setMood] = useState('okay')
  const [saved, setSaved] = useState(false)
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }
  const today = new Date().toISOString().split('T')[0]
  const todayFormatted = new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })

  useEffect(() => {
    axios.get('http://localhost:5000/api/diary', { headers }).then(r => setEntries(r.data))
    axios.get(`http://localhost:5000/api/diary/${today}`, { headers }).then(r => {
      if (r.data) { setContent(r.data.content); setMood(r.data.mood) }
    })
  }, [])

  const save = async () => {
    await axios.post('http://localhost:5000/api/diary', { date:today, content, mood }, { headers })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    const r = await axios.get('http://localhost:5000/api/diary', { headers })
    setEntries(r.data)
  }

  return (
    <div style={{ maxWidth:580, margin:'0 auto', padding:'2rem 1rem', fontFamily:'Segoe UI,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <h2 style={{ fontSize:20, fontWeight:600 }}>Daily Journal</h2>
        <Link to="/dashboard" style={{ fontSize:13, color:'#555', textDecoration:'none', padding:'7px 14px', border:'0.5px solid #ddd', borderRadius:8 }}>← Back</Link>
      </div>

      <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:12 }}>
          <p style={{ fontSize:13, fontWeight:600 }}>{todayFormatted}</p>
          <div style={{ display:'flex', gap:6 }}>
            {MOODS.map(m => (
              <button key={m} onClick={() => setMood(m)} title={m}
                style={{ width:28, height:28, borderRadius:'50%', border: mood===m ? `2px solid ${MOOD_COLOR[m]}` : '0.5px solid #eee', background: mood===m ? MOOD_COLOR[m]+'30' : 'transparent', cursor:'pointer', fontSize:14 }}>
                {MOOD_EMOJI[m]}
              </button>
            ))}
          </div>
        </div>
        <textarea value={content} onChange={e => setContent(e.target.value)}
          placeholder="How did you spend your day? What did you learn, feel, or accomplish?"
          rows={6}
          style={{ width:'100%', padding:'10px 14px', borderRadius:8, border:'0.5px solid #ddd', fontSize:13.5, lineHeight:1.7, fontFamily:'inherit', outline:'none', resize:'vertical', color:'#333' }} />
        <button onClick={save}
          style={{ marginTop:10, padding:'9px 20px', background: saved ? '#22c55e' : '#1a1a1a', color:'#fff', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight:500, transition:'background .3s' }}>
          {saved ? 'Saved!' : 'Save Entry'}
        </button>
      </div>

      {entries.filter(e => e.date !== today).length > 0 && (
        <div>
          <p style={{ fontSize:11, color:'#aaa', fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Past Entries</p>
          {entries.filter(e => e.date !== today).map(e => (
            <div key={e._id} style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:10, padding:'12px 14px', marginBottom:8 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                <span style={{ fontSize:12, color:'#888' }}>{new Date(e.date+'T00:00:00').toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}</span>
                <span style={{ fontSize:14 }}>{MOOD_EMOJI[e.mood]}</span>
              </div>
              <p style={{ fontSize:13, color:'#555', lineHeight:1.6, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{e.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}