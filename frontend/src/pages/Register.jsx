import React, { useState } from 'react'
import { postJson } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const navigate = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [password, setPassword] = useState('')
  const [dni, setDni] = useState('')
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const capitalizeFirstLetter = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
  };

  const handleDniChange = (e) => {
    const value = e.target.value;
    const dniRegex = /^([0-9]{8}[A-Z]|[A-Z][0-9]{7}[A-Z])$/; // Updated regex to validate both '12345678A' and 'X1234567X' formats
    if (!dniRegex.test(value)) {
      e.target.setCustomValidity('El DNI debe tener el formato "12345678A" o "X1234567X"');
    } else {
      e.target.setCustomValidity('');
    }
    setDni(value);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage(null)

    const formattedFirstName = capitalizeFirstLetter(firstName)
    const formattedLastName = capitalizeFirstLetter(lastName)

    if (!dni || !formattedFirstName || !formattedLastName || !password) {
      setMessage({ type: 'error', text: 'DNI, nombre, apellido y contraseña son requeridos' })
      return
    }
    setLoading(true)
    try {
      const username = dni // Use DNI as the username
      const res = await postJson('/api/auth/register', { username, firstName: formattedFirstName, lastName: formattedLastName, password })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.message || 'Registro fallido')
      }
      const successMsg = 'Usuario registrado correctamente'
      console.log(successMsg)
      setMessage({ type: 'success', text: successMsg })
      setDni('')
      setFirstName('')
      setLastName('')
      setPassword('')
      // redirect to login for convenience
      navigate('/login')
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ maxWidth: 420 }}>
        <label>
          DNI/NIE
          <input
            value={dni}
            onChange={handleDniChange}
            pattern="^([0-9]{8}[A-Z]|[A-Z][0-9]{7}[A-Z])$"
            required
            title="El DNI debe tener el formato '12345678A' o 'X1234567X'"
          />
        </label>
        <br />
        <label>
          Nombre
          <input value={firstName} onChange={e => setFirstName(e.target.value)} />
        </label>
        <br />
        <label>
          Apellido
          <input value={lastName} onChange={e => setLastName(e.target.value)} />
        </label>
        <br />
        <label>
          Contraseña
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={handlePasswordChange}
              minLength="8"
              required
              title="La contraseña debe tener al menos 8 caracteres"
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
        <button type="submit" disabled={loading}>{loading ? 'Registrando...' : 'Registrar'}</button>
      </form>

      {message && (
        <div style={{ marginTop: 12, color: message.type === 'error' ? 'crimson' : 'green' }}>
          {message.text}
        </div>
      )}
    </div>
  )
}
