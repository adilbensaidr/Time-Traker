import React, { useState } from 'react'
import { postJson, decodeJwt } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false);

  const handleUsernameChange = (e) => {
    const value = e.target.value.toUpperCase();
    setUsername(value);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    if (!username || !password) {
      setMessage({ type: 'error', text: 'Username and password are required' })
      return
    }
    setLoading(true)
    try {
      const res = await postJson('/api/auth/login', { username, password })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.message || 'Login failed')
      // store token
      localStorage.setItem('token', body.token)
      const payload = decodeJwt(body.token)
      setMessage({ type: 'success', text: 'Login correcto' })
      // redirect based on role
      if (payload && payload.role) {
        if (payload.role === 'admin') navigate('/admin')
        else if (payload.role === 'manager') navigate('/manager')
        else navigate('/user')
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ maxWidth: 420 }}>
        <label>
          DNI
          <input value={username} onChange={handleUsernameChange} />
        </label>
        <br />
        <label>
          Contraseña
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              style={{ marginLeft: 8 }}
            >
              {showPassword ? 'Ocultar' : 'Ver'}
            </button>
          </div>
        </label>
        <br />
        <button type="submit" disabled={loading}>{loading ? 'Entrando...' : 'Entrar'}</button>
      </form>

      {message && (
        <div style={{ marginTop: 12, color: message.type === 'error' ? 'crimson' : 'green' }}>
          {message.text}
        </div>
      )}
    </div>
  )
}
