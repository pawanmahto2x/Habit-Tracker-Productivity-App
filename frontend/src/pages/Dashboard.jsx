import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'

const PRIORITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' }
const PRIORITY_LABEL = { high: 'High', medium: 'Medium', low: 'Low' }

function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', marginBottom: 8, border: '0.5px solid #eee', borderRadius: 10, background: '#fff', transition: 'opacity 0.2s' }}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo)}
        style={{ width: 16, height: 16, cursor: 'pointer', accentColor: '#22c55e', flexShrink: 0 }}
      />
      <span style={{ flex: 1, fontSize: 14, color: todo.completed ? '#bbb' : '#1a1a1a' }}>
        {todo.text}
      </span>
      {todo.completed ? (
        <span style={{ fontSize: 11, background: '#f0fdf4', color: '#16a34a', border: '0.5px solid #bbf7d0', borderRadius: 20, padding: '3px 10px', fontWeight: 600, flexShrink: 0 }}>
          Completed
        </span>
      ) : (
        <span title={PRIORITY_LABEL[todo.priority || 'medium']} style={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_COLOR[todo.priority || 'medium'], flexShrink: 0 }} />
      )}
      <button
        onClick={() => onDelete(todo._id)}
        style={{ padding: '3px 8px', borderRadius: 6, border: '0.5px solid #eee', background: 'transparent', cursor: 'pointer', color: '#ccc', fontSize: 12 }}>
        ✕
      </button>
    </div>
  )
}

export default function Dashboard() {
  const [todos, setTodos] = useState([])
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('medium')
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const name = localStorage.getItem('name')
  const token = localStorage.getItem('token')
  const today = new Date().toISOString().split('T')[0]
  const headers = { Authorization: `Bearer ${token}` }

  const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  const fetchStreak = async () => {
    const res = await axios.get('http://localhost:5000/api/todos/streak', { headers })
    setStreak(res.data.streak)
  }

  useEffect(() => {
    const load = async () => {
      try {
        const [todosRes, streakRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/todos?date=${today}`, { headers }),
          axios.get('http://localhost:5000/api/todos/streak', { headers })
        ])
        setTodos(todosRes.data)
        setStreak(streakRes.data.streak)
      } catch {
        logout()
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const addTodo = async () => {
    if (!text.trim()) return
    const res = await axios.post('http://localhost:5000/api/todos',
      { text, priority, date: today }, { headers })
    setTodos([res.data, ...todos])
    setText('')
    setPriority('medium')
  }

  const toggleTodo = async (todo) => {
    const res = await axios.put(
      `http://localhost:5000/api/todos/${todo._id}`,
      { completed: !todo.completed },
      { headers }
    )
    setTodos(prev => prev.map(t => t._id === todo._id ? res.data : t))
    fetchStreak()
  }

  const deleteTodo = async (id) => {
    await axios.delete(`http://localhost:5000/api/todos/${id}`, { headers })
    setTodos(prev => prev.filter(t => t._id !== id))
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    navigate('/login')
  }

  if (loading) return (
    <div style={{ textAlign: 'center', marginTop: 100, color: '#999', fontSize: 14 }}>Loading...</div>
  )

  const pending = todos.filter(t => !t.completed)
  const completed = todos.filter(t => t.completed)
  const progress = todos.length ? Math.round((completed.length / todos.length) * 100) : 0
  const allDone = todos.length > 0 && progress === 100

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'Segoe UI, sans-serif' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 2 }}>{getGreeting()}, {name}</h2>
          <p style={{ fontSize: 13, color: '#888' }}>{todayFormatted}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/history" style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>History</Link>
          <Link to="/analysis" style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>Analysis</Link>
          <Link to="/goals"  style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>Goals</Link>
          <Link to="/diary"  style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>Diary</Link>
          <Link to="/health" style={{ fontSize: 13, color: '#555', textDecoration: 'none', padding: '7px 14px', border: '0.5px solid #ddd', borderRadius: 8 }}>Health</Link>
          <button onClick={logout} style={{ padding: '7px 14px', borderRadius: 8, border: '0.5px solid #ddd', cursor: 'pointer', background: 'transparent', fontSize: 13 }}>Logout</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: '1.5rem' }}>
        <div style={{ background: '#fff', border: '0.5px solid #eee', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#f59e0b' }}>{streak}</div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>day streak</div>
        </div>
        <div style={{ background: '#fff', border: '0.5px solid #eee', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#22c55e' }}>{completed.length}/{todos.length}</div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>done today</div>
        </div>
        <div style={{ background: '#fff', border: '0.5px solid #eee', borderRadius: 10, padding: '14px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#3b82f6' }}>{progress}%</div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>completion</div>
        </div>
      </div>

      {todos.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ background: '#f0f0f0', borderRadius: 20, height: 7, overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: allDone ? '#22c55e' : '#3b82f6', borderRadius: 20, transition: 'width 0.4s ease' }} />
          </div>
          {allDone && (
            <p style={{ fontSize: 13, color: '#16a34a', marginTop: 8, textAlign: 'center', fontWeight: 600 }}>
              All tasks done for today! Great work.
            </p>
          )}
        </div>
      )}

      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="Add a task for today..."
            style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '0.5px solid #ddd', fontSize: 14, outline: 'none', fontFamily: 'inherit' }}
          />
          <button onClick={addTodo} style={{ padding: '10px 18px', background: '#1a1a1a', color: '#fff', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500 }}>
            Add
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#aaa' }}>Priority:</span>
          {['low', 'medium', 'high'].map(p => (
            <button key={p} onClick={() => setPriority(p)} style={{ padding: '4px 12px', borderRadius: 20, border: `1px solid ${PRIORITY_COLOR[p]}`, background: priority === p ? PRIORITY_COLOR[p] : 'transparent', color: priority === p ? '#fff' : PRIORITY_COLOR[p], fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
              {PRIORITY_LABEL[p]}
            </button>
          ))}
        </div>
      </div>

      {pending.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 11, color: '#aaa', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 8 }}>Pending ({pending.length})</p>
          {pending.map(todo => (
            <TodoItem key={todo._id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <p style={{ fontSize: 11, color: '#aaa', fontWeight: 600, letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: 8 }}>Completed ({completed.length})</p>
          {completed.map(todo => (
            <TodoItem key={todo._id} todo={todo} onToggle={toggleTodo} onDelete={deleteTodo} />
          ))}
        </div>
      )}

      {todos.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: '#ccc' }}>
          <p style={{ fontSize: 15, marginBottom: 6 }}>No tasks for today yet.</p>
          <p style={{ fontSize: 13 }}>Add your first task above to start your streak!</p>
        </div>
      )}
    </div>
  )
}