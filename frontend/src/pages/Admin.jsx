import React, { useState, useEffect } from 'react'
import { getWithAuth, postJson } from '../api'
import { useNavigate } from 'react-router-dom'
import Manager from './Manager'

export default function Admin() {
  const [resp, setResp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('manager')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [message, setMessage] = useState(null)
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    const call = async () => {
      try {
        const r = await getWithAuth('/api/users/admin')
        if (!mounted) return
        const body = await r.json().catch(() => ({}))
        if (r.status === 200) {
          setResp({ status: 200, body })
        } else if (r.status === 401 || r.status === 403) {
          console.warn('Unauthorized:', r.status, body)
          localStorage.removeItem('token')
          navigate('/login')
        } else {
          setResp({ status: r.status, body })
        }
      } catch (err) {
        console.error('API call error:', err)
        navigate('/login')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    call()
    return () => { mounted = false }
  }, [navigate])

  const fetchUsers = async () => {
    try {
      const res = await getWithAuth('/api/users/list')
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      } else {
        console.error('Error fetching users')
      }
    } catch (err) {
      console.error('Error fetching users:', err)
    }
  }

  const handleUserCreation = async (e) => {
    e.preventDefault()
    setMessage(null)
    if (!username || !password || !role) {
      setMessage({ type: 'error', text: 'All fields are required' })
      return
    }
    try {
      const res = await postJson('/api/auth/register', { username, password, role })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.message || 'Error creating user')
      }
      setMessage({ type: 'success', text: 'User created successfully' })
      setUsername('')
      setPassword('')
      setRole('user')
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (!selectedUser || !newPassword) {
      setMessage({ type: 'error', text: 'Please select a user and enter a new password' })
      return
    }
    try {
      const res = await postJson('/api/users/change-password-admin', {
        userId: selectedUser,
        newPassword,
      })
      if (res.ok) {
        setMessage({ type: 'success', text: 'Password updated successfully' })
        setNewPassword('')
        setSelectedUser('')
      } else {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.message || 'Error updating password')
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  useEffect(() => {
    if (activeTab === 'changePassword') {
      fetchUsers()
    }
  }, [activeTab])

  return (
    <div>
      <h1>Admin Panel</h1>

      <nav>
        <button onClick={() => setActiveTab('manager')} disabled={activeTab === 'manager'}>Manager Panel</button>
        <button onClick={() => setActiveTab('createUser')} disabled={activeTab === 'createUser'}>Create User</button>
        <button onClick={() => setActiveTab('changePassword')} disabled={activeTab === 'changePassword'}>Change User Password</button>
      </nav>

      {activeTab === 'manager' && <Manager />}

      {activeTab === 'createUser' && (
        <section>
          <h3>Create User</h3>
          <form onSubmit={handleUserCreation} style={{ maxWidth: 420 }}>
            <label>
              Username
              <input value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <br />
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <br />
            <label>
              Role
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">user</option>
                <option value="manager">manager</option>
                <option value="admin">admin</option>
              </select>
            </label>
            <br />
            <button type="submit">Create User</button>
          </form>

          {message && (
            <div style={{ marginTop: 12, color: message.type === 'error' ? 'crimson' : 'green' }}>
              {message.text}
            </div>
          )}
        </section>
      )}

      {activeTab === 'changePassword' && (
        <section>
          <h3>Change User Password</h3>
          <form onSubmit={handlePasswordChange} style={{ maxWidth: 420 }}>
            <label>
              Select User
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                required
              >
                <option value="">-- Select a user --</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.username}
                  </option>
                ))}
              </select>
            </label>
            <br />
            <label>
              New Password
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength="8"
                title="Password must be at least 8 characters long"
              />
            </label>
            <br />
            <button type="submit">Update Password</button>
          </form>

          {message && (
            <div style={{ marginTop: 12, color: message.type === 'error' ? 'crimson' : 'green' }}>
              {message.text}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
