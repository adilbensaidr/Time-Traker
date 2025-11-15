import React from 'react'
import { Navigate } from 'react-router-dom'
import { decodeJwt } from '../api'

// allowedRoles: array of roles allowed for this route
export default function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />

  const payload = decodeJwt(token)
  if (!payload || !payload.role) return <Navigate to="/login" replace />

  if (!allowedRoles.includes(payload.role)) return <Navigate to="/login" replace />

  return children
}
