import { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('name', res.data.name)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div style={{ maxWidth: 380, margin: '80px auto', padding: '2rem', border: '0.5px solid #ddd', borderRadius: 12 }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Login</h2>
      {error && <p style={{ color: 'red', marginBottom: 12 }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange}
          style={{ width: '100%', marginBottom: 12, padding: '10px', borderRadius: 8, border: '0.5px solid #ccc' }} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange}
          style={{ width: '100%', marginBottom: 16, padding: '10px', borderRadius: 8, border: '0.5px solid #ccc' }} />
        <button type="submit" style={{ width: '100%', padding: '10px', background: '#1a1a1a', color: '#fff', borderRadius: 8, border: 'none', cursor: 'pointer' }}>
          Login
        </button>
      </form>
      <p style={{ marginTop: 16, fontSize: 13, textAlign: 'center' }}>No account? <Link to="/register">Register</Link></p>
    </div>
  )
}