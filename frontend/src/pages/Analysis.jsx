import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

export default function Analysis() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    axios.get('http://localhost:5000/api/analysis', { headers })
      .then(res => { setData(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ textAlign:'center', marginTop:100, color:'#999' }}>Analysing your habits...</div>

  return (
    <div style={{ maxWidth:580, margin:'0 auto', padding:'2rem 1rem', fontFamily:'Segoe UI,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <h2 style={{ fontSize:20, fontWeight:600 }}>Monthly Analysis</h2>
        <Link to="/dashboard" style={{ fontSize:13, color:'#555', textDecoration:'none', padding:'7px 14px', border:'0.5px solid #ddd', borderRadius:8 }}>← Back</Link>
      </div>

      {!data?.hasData ? (
        <div style={{ textAlign:'center', color:'#aaa', padding:'3rem 0' }}>
          <p style={{ fontSize:15 }}>No data yet.</p>
          <p style={{ fontSize:13, marginTop:6 }}>Use the app for a few days to see your analysis.</p>
        </div>
      ) : (
        <>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:'1.5rem' }}>
            {[
              { label:'Completion Rate', value:data.overallRate+'%', color:'#22c55e' },
              { label:'Active Days', value:data.activeDays+'/30', color:'#3b82f6' },
              { label:'Best Streak', value:data.maxStreak+' days', color:'#f59e0b' },
              { label:'High Priority Done', value:data.highRate+'%', color:'#8b5cf6' },
              { label:'Tasks Completed', value:data.completedTasks, color:'#22c55e' },
              { label:'Avg Tasks/Day', value:data.avgTasksPerDay, color:'#64748b' }
            ].map(s => (
              <div key={s.label} style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:10, padding:'12px', textAlign:'center' }}>
                <div style={{ fontSize:20, fontWeight:700, color:s.color }}>{s.value}</div>
                <div style={{ fontSize:11, color:'#aaa', marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1.5rem' }}>
            <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'#aaa', marginBottom:12 }}>Personalised Feedback</p>
            {data.feedback.map((line, i) => (
              <div key={i} style={{ display:'flex', gap:10, marginBottom:12, alignItems:'flex-start' }}>
                <div style={{ width:20, height:20, borderRadius:'50%', background:'#f0f9ff', border:'0.5px solid #bae6fd', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#0284c7', flexShrink:0, marginTop:1 }}>{i+1}</div>
                <p style={{ fontSize:13.5, lineHeight:1.7, color:'#444' }}>{line}</p>
              </div>
            ))}
          </div>

          <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem' }}>
            <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'#aaa', marginBottom:12 }}>Daily completion — last 30 days</p>
            <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
              {data.dailyRates.map(d => {
                const bg = d.rate === 100 ? '#22c55e' : d.rate >= 50 ? '#86efac' : d.rate > 0 ? '#fde68a' : '#fee2e2'
                return <div key={d.date} title={d.date+': '+d.rate+'%'} style={{ width:16, height:16, borderRadius:3, background:bg }} />
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}