import { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'

const DIET_PLANS = {
  balanced: { breakfast:'Oats + banana + milk', lunch:'Rice + dal + sabzi + salad', dinner:'Roti + paneer/chicken + vegetables', water:8 },
  highProtein: { breakfast:'Eggs + whole wheat toast + milk', lunch:'Chicken breast + brown rice + salad', dinner:'Fish/tofu + vegetables + dal', water:10 },
  vegetarian: { breakfast:'Poha + sprouts + tea', lunch:'Dal + roti + curd + sabzi', dinner:'Khichdi + vegetable curry', water:8 },
  weightLoss: { breakfast:'Fruits + Greek yogurt', lunch:'Salad + grilled chicken/paneer + soup', dinner:'Soup + salad + small portion roti', water:12 }
}

const EXERCISE_SUGGESTIONS = [
  { name:'Morning Walk/Run', duration:30 }, { name:'Push-ups', duration:10 },
  { name:'Squats', duration:10 }, { name:'Plank', duration:5 },
  { name:'Yoga', duration:20 }, { name:'Cycling', duration:30 },
  { name:'Jump Rope', duration:15 }, { name:'Pull-ups', duration:10 }
]

export default function Health() {
  const [log, setLog] = useState(null)
  const [steps, setSteps] = useState(0)
  const [exName, setExName] = useState('')
  const [exDur, setExDur] = useState('')
  const [dietPlan, setDietPlan] = useState('balanced')
  const [weekData, setWeekData] = useState([])
  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:5000/api/health/today', { headers }),
      axios.get('http://localhost:5000/api/health/week', { headers })
    ]).then(([todayRes, weekRes]) => {
      setLog(todayRes.data)
      setSteps(todayRes.data.steps || 0)
      setWeekData(weekRes.data)
    })
  }, [])

  const updateSteps = async (val) => {
    const s = Math.max(0, Math.min(30000, val))
    setSteps(s)
    const res = await axios.put('http://localhost:5000/api/health/today', { steps: s }, { headers })
    setLog(res.data)
  }

  const addExercise = async () => {
    if (!exName.trim()) return
    const res = await axios.post('http://localhost:5000/api/health/exercise', { name:exName, duration:parseInt(exDur)||30 }, { headers })
    setLog(res.data)
    setExName(''); setExDur('')
  }

  const removeExercise = async (idx) => {
    const res = await axios.delete(`http://localhost:5000/api/health/exercise/${idx}`, { headers })
    setLog(res.data)
  }

  const saveDiet = async () => {
    const plan = DIET_PLANS[dietPlan]
    const res = await axios.put('http://localhost:5000/api/health/today', { diet: plan }, { headers })
    setLog(res.data)
  }

  if (!log) return <div style={{ textAlign:'center', marginTop:100, color:'#999' }}>Loading...</div>

  const stepPct = Math.min(100, Math.round((steps / 10000) * 100))
  const totalExercise = (log.exercises||[]).reduce((s,e) => s + e.duration, 0)
  const avgSteps = weekData.length ? Math.round(weekData.reduce((s,d) => s+d.steps, 0) / weekData.length) : 0

  return (
    <div style={{ maxWidth:580, margin:'0 auto', padding:'2rem 1rem', fontFamily:'Segoe UI,sans-serif' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <h2 style={{ fontSize:20, fontWeight:600 }}>Health Tracker</h2>
        <Link to="/dashboard" style={{ fontSize:13, color:'#555', textDecoration:'none', padding:'7px 14px', border:'0.5px solid #ddd', borderRadius:8 }}>← Back</Link>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginBottom:'1.5rem' }}>
        {[
          { label:'Steps Today', value:steps.toLocaleString(), color:'#3b82f6' },
          { label:'Exercise', value:totalExercise+' mins', color:'#22c55e' },
          { label:'Avg Steps/Week', value:avgSteps.toLocaleString(), color:'#f59e0b' }
        ].map(s => (
          <div key={s.label} style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:10, padding:'12px', textAlign:'center' }}>
            <div style={{ fontSize:18, fontWeight:700, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:11, color:'#aaa', marginTop:2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1rem' }}>
        <p style={{ fontSize:12, color:'#aaa', fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Step Goal — 10,000 steps</p>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
          <div style={{ flex:1, background:'#f0f0f0', borderRadius:20, height:10, overflow:'hidden' }}>
            <div style={{ width:`${stepPct}%`, height:'100%', background: stepPct>=100?'#22c55e':'#3b82f6', borderRadius:20, transition:'width .4s' }} />
          </div>
          <span style={{ fontSize:13, fontWeight:600, color: stepPct>=100?'#22c55e':'#1a1a1a', minWidth:36 }}>{stepPct}%</span>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <input type="number" value={steps} min={0} max={30000} step={100}
            onChange={e => updateSteps(parseInt(e.target.value)||0)}
            style={{ flex:1, padding:'9px 12px', borderRadius:8, border:'0.5px solid #ddd', fontSize:14, outline:'none' }} />
          <span style={{ fontSize:13, color:'#888' }}>/ 10,000 steps</span>
        </div>
        {stepPct >= 100 && <p style={{ fontSize:13, color:'#22c55e', marginTop:8, fontWeight:500 }}>Step goal achieved today! Great work.</p>}
      </div>

      <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem', marginBottom:'1rem' }}>
        <p style={{ fontSize:12, color:'#aaa', fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Exercise Log</p>
        <div style={{ display:'flex', gap:6, marginBottom:10, flexWrap:'wrap' }}>
          {EXERCISE_SUGGESTIONS.map(e => (
            <button key={e.name} onClick={() => { setExName(e.name); setExDur(String(e.duration)) }}
              style={{ fontSize:11, padding:'4px 10px', borderRadius:20, border:'0.5px solid #ddd', background:'#f8f8f8', cursor:'pointer', color:'#555' }}>
              + {e.name}
            </button>
          ))}
        </div>
        <div style={{ display:'flex', gap:8, marginBottom:12 }}>
          <input value={exName} onChange={e => setExName(e.target.value)} placeholder="Exercise name"
            style={{ flex:2, padding:'9px 12px', borderRadius:8, border:'0.5px solid #ddd', fontSize:13, outline:'none', fontFamily:'inherit' }} />
          <input value={exDur} onChange={e => setExDur(e.target.value)} placeholder="Mins" type="number"
            style={{ flex:1, padding:'9px 12px', borderRadius:8, border:'0.5px solid #ddd', fontSize:13, outline:'none' }} />
          <button onClick={addExercise} style={{ padding:'9px 14px', background:'#1a1a1a', color:'#fff', borderRadius:8, border:'none', cursor:'pointer', fontSize:13 }}>Add</button>
        </div>
        {(log.exercises||[]).length === 0 && <p style={{ fontSize:13, color:'#ccc', textAlign:'center', padding:'8px 0' }}>No exercises logged yet</p>}
        {(log.exercises||[]).map((e,i) => (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'0.5px solid #f5f5f5' }}>
            <span style={{ flex:1, fontSize:13, color:'#333' }}>{e.name}</span>
            <span style={{ fontSize:12, color:'#888' }}>{e.duration} mins</span>
            <button onClick={() => removeExercise(i)} style={{ background:'transparent', border:'none', cursor:'pointer', color:'#ccc', fontSize:14 }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ background:'#fff', border:'0.5px solid #eee', borderRadius:12, padding:'1.25rem' }}>
        <p style={{ fontSize:12, color:'#aaa', fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Diet Plan</p>
        <div style={{ display:'flex', gap:6, marginBottom:12, flexWrap:'wrap' }}>
          {Object.keys(DIET_PLANS).map(p => (
            <button key={p} onClick={() => setDietPlan(p)}
              style={{ fontSize:12, padding:'5px 12px', borderRadius:20, border: dietPlan===p?'1.5px solid #1a1a1a':'0.5px solid #ddd', background: dietPlan===p?'#1a1a1a':'transparent', color: dietPlan===p?'#fff':'#555', cursor:'pointer', fontWeight: dietPlan===p?500:400 }}>
              {p.charAt(0).toUpperCase()+p.slice(1).replace(/([A-Z])/g,' $1')}
            </button>
          ))}
        </div>
        {['breakfast','lunch','dinner'].map(meal => (
          <div key={meal} style={{ display:'flex', gap:10, padding:'8px 0', borderBottom:'0.5px solid #f5f5f5' }}>
            <span style={{ fontSize:12, color:'#aaa', width:60, flexShrink:0, textTransform:'capitalize' }}>{meal}</span>
            <span style={{ fontSize:13, color:'#444', lineHeight:1.5 }}>{DIET_PLANS[dietPlan][meal]}</span>
          </div>
        ))}
        <div style={{ display:'flex', gap:10, padding:'8px 0', marginTop:4, alignItems:'center' }}>
          <span style={{ fontSize:12, color:'#aaa', width:60 }}>Water</span>
          <span style={{ fontSize:13, color:'#3b82f6' }}>{DIET_PLANS[dietPlan].water} glasses target</span>
        </div>
        <button onClick={saveDiet} style={{ marginTop:10, padding:'8px 16px', background:'#f0f9ff', color:'#0284c7', border:'0.5px solid #bae6fd', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:500 }}>
          Apply This Plan for Today
        </button>
      </div>
    </div>
  )
}