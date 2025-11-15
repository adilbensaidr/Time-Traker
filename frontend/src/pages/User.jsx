import React, { useState, useEffect } from 'react'
import { postJson, getWithAuth, buildQuery, deleteWithAuth } from '../api'
import { useNavigate } from 'react-router-dom'

export default function User() {
  const [zone, setZone] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [message, setMessage] = useState(null)
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(false)
  const [zones, setZones] = useState([])
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('records');
  const navigate = useNavigate()

  const fetchList = async () => {
    setLoading(true)
    try {
      const q = buildQuery({})
      const r = await getWithAuth('/api/workhours' + q)
      if (r.status === 401 || r.status === 403) {
        localStorage.removeItem('token')
        navigate('/login')
        return
      }
      const body = await r.json().catch(() => [])
      setList(body)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este registro?')) return
    try {
      const r = await deleteWithAuth('/api/workhours/' + id)
      if (!r.ok) {
        let text = await r.text().catch(() => '')
        try { text = JSON.parse(text) } catch (e) {}
        console.error('Delete failed response:', text)
        throw new Error(text && text.message ? text.message : 'Error eliminando')
      }
      fetchList()
    } catch (err) {
      console.error(err)
      setMessage({ type: 'error', text: err.message })
    }
  }

  useEffect(() => {
    fetchList()
    const fetchZones = async () => {
      try {
        const r = await getWithAuth('/api/users/zones')
        if (r.ok) setZones(await r.json().catch(() => []))
      } catch (err) { console.error(err) }
    }
    fetchZones()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)
    if (!zone || !start || !end) return setMessage({ type: 'error', text: 'Zona, inicio y fin requeridos' })
    try {
      const res = await postJson('/api/workhours', { zone, start, end })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.message || 'Error creating')
      setMessage({ type: 'success', text: 'Work hour creada' })
      setZone('')
      setStart('')
      setEnd('')
      fetchList()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' })
      return
    }

    try {
      const res = await postJson('/api/users/change-password', {
        currentPassword,
        newPassword,
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.message || 'Error al cambiar la contraseña')
      }
      setMessage({ type: 'success', text: 'Contraseña cambiada correctamente' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  const toggleCurrentPasswordVisibility = () => {
    setShowCurrentPassword(!showCurrentPassword)
  }

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword(!showNewPassword)
  }

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div>
      <nav>
        <button onClick={() => handleTabChange('records')} disabled={activeTab === 'records'}>Mis Registros</button>
        <button onClick={() => handleTabChange('changePassword')} disabled={activeTab === 'changePassword'}>Cambiar Contraseña</button>
      </nav>

      {activeTab === 'records' && (
        <div>
          <h1>Registrar horas</h1>
          <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
            <label>Zona
              <select value={zone} onChange={e => setZone(e.target.value)} required>
                <option value="">Seleccionar zona</option>
                {zones.map(z => <option key={z._id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <br />
            <label>Inicio<input type="datetime-local" value={start} onChange={e => setStart(e.target.value)} required /></label>
            <br />
            <label>Fin<input type="datetime-local" value={end} onChange={e => setEnd(e.target.value)} required /></label>
            <br />
            <button type="submit">Guardar</button>
          </form>

          {message && <div style={{ color: message.type === 'error' ? 'crimson' : 'green' }}>{message.text}</div>}

          <h2 style={{ marginTop: 18 }}>Mis registros</h2>
          {loading ? <p>Cargando...</p> : (
            <div className="tabla">
              <div className="fila cabecera">
                <div>Zona</div>
                <div>Inicio</div>
                <div>Fin</div>
                <div>Horas</div>
                <div>Pagado</div>
                <div>Acción</div>
              </div>
              {list.map(item => (
                <div className="fila" key={item._id}>
                  <div data-label="Zona">{item.zone}</div>
                  <div data-label="Inicio">{new Date(item.start).toLocaleString()}</div>
                  <div data-label="Fin">{new Date(item.end).toLocaleString()}</div>
                  <div data-label="Horas">{(item.durationHours || 0).toFixed(2)}</div>
                  <div data-label="Pagado">{item.paid ? 'Sí' : 'No'}</div>
                  <div data-label="Acción" style={{display: 'flex', flexDirection: 'column'}}>
                    <button onClick={() => handleDelete(item._id)}>Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'changePassword' && (
        <div>
          <h2>Cambiar contraseña</h2>
          <form onSubmit={handleChangePassword} style={{ maxWidth: 480 }}>
            <label>Contraseña actual
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={toggleCurrentPasswordVisibility}
                  style={{ marginLeft: 8 }}
                >
                  {showCurrentPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </label>
            <br />
            <label>Nueva contraseña
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength="8"
                  title="La contraseña debe tener al menos 8 caracteres"
                />
                <button
                  type="button"
                  onClick={toggleNewPasswordVisibility}
                  style={{ marginLeft: 8 }}
                >
                  {showNewPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </label>
            <br />
            <label>Confirmar nueva contraseña
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={toggleConfirmPasswordVisibility}
                  style={{ marginLeft: 8 }}
                >
                  {showConfirmPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </label>
            <br />
            <button type="submit">Cambiar contraseña</button>
          </form>

          {message && <div style={{ color: message.type === 'error' ? 'crimson' : 'green' }}>{message.text}</div>}
        </div>
      )}
    </div>
  )
}
