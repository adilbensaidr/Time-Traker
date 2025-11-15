import React, { useState, useEffect } from 'react'
import { getWithAuth, patchJson, buildQuery, postJson, deleteWithAuth } from '../api'
import { useNavigate } from 'react-router-dom'

export default function Manager() {
  const [list, setList] = useState([])
  const [usersTotals, setUsersTotals] = useState([])
  const [zoneTotals, setZoneTotals] = useState([])
  const [filterUser, setFilterUser] = useState('')
  const [filterZone, setFilterZone] = useState('')
  const [users, setUsers] = useState([])
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const fetchList = async () => {
    setLoading(true)
    try {
      const q = buildQuery({ user: filterUser, zone: filterZone })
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
    } finally { setLoading(false) }
  }

  const fetchTotals = async () => {
    try {
      const ru = await getWithAuth('/api/workhours/totals?by=user')
      const rz = await getWithAuth('/api/workhours/totals?by=zone')
      if (ru.ok) setUsersTotals(await ru.json().catch(() => []))
      if (rz.ok) setZoneTotals(await rz.json().catch(() => []))
    } catch (err) { console.error(err) }
  }

  const fetchUsersAndZones = async () => {
    try {
      const ru = await getWithAuth('/api/users/list')
      if (ru.ok) setUsers(await ru.json().catch(() => []))
      const rz = await getWithAuth('/api/users/zones')
      if (rz.ok) setZones(await rz.json().catch(() => []))
    } catch (err) { console.error(err) }
  }

  useEffect(() => { fetchList(); fetchTotals(); fetchUsersAndZones() }, [])

  const [newZone, setNewZone] = useState('')
  const [zoneMessage, setZoneMessage] = useState(null)
  const [selectedZoneToDelete, setSelectedZoneToDelete] = useState('')

  const createZone = async (e) => {
    e.preventDefault()
    setZoneMessage(null)
    if (!newZone) return setZoneMessage({ type: 'error', text: 'Nombre de zona requerido' })
    try {
      const r = await postJson('/api/users/zones', { name: newZone })
      const b = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(b.message || 'Error creando zona')
      setZoneMessage({ type: 'success', text: 'Zona creada' })
      setNewZone('')
      fetchUsersAndZones()
    } catch (err) {
      setZoneMessage({ type: 'error', text: err.message })
    }
  }

  const deleteZone = async (zoneId) => {
    if (!window.confirm('¿Eliminar esta zona? Esto no eliminará registros existentes automáticamente.')) return;
    try {
      // Llamar al backend para intentar eliminar la zona
      const response = await fetch(`/api/users/zones/${zoneId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        // Mostrar alerta si hay registros asociados o cualquier otro error
        alert(result.message || 'Error eliminando la zona.');
        return;
      }

      // Mostrar mensaje de éxito y actualizar la lista de zonas
      alert('Zona eliminada exitosamente.');
      fetchUsersAndZones();
    } catch (err) {
      console.error('Error en deleteZone:', err);
      alert('Error eliminando la zona. Por favor, inténtelo de nuevo más tarde.');
    }
  }

  const togglePaid = async (id, current) => {
    try {
      const r = await patchJson('/api/workhours/' + id + '/paid', { paid: !current })
      if (!r.ok) throw new Error('Error updating')
      fetchList(); fetchTotals()
    } catch (err) { console.error(err) }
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
      fetchList(); fetchTotals()
    } catch (err) { console.error(err) }
  }

  const [activeTab, setActiveTab] = useState('filters')

  const [editingRecord, setEditingRecord] = useState(null)
  const [editStart, setEditStart] = useState('')
  const [editEnd, setEditEnd] = useState('')

  const handleEdit = (record) => {
    setEditingRecord(record._id)
    setEditStart(new Date(record.start).toISOString().slice(0, 16))
    setEditEnd(new Date(record.end).toISOString().slice(0, 16))
  }

  const saveEdit = async () => {
    try {
      console.log('Saving edit for record:', editingRecord);
      console.log('Start time:', editStart, 'End time:', editEnd);

      const r = await patchJson(`/api/workhours/${editingRecord}`, {
        start: new Date(editStart).toISOString(),
        end: new Date(editEnd).toISOString(),
      });

      if (!r.ok) {
        const errorText = await r.text();
        console.error('Error response from server:', errorText);
        throw new Error('Error updating record');
      }

      console.log('Record updated successfully');
      setEditingRecord(null);
      fetchList();
    } catch (err) {
      console.error('Error in saveEdit function:', err);
    }
  }

  const cancelEdit = () => {
    setEditingRecord(null)
  }

  const [selectedUser, setSelectedUser] = useState('')
  const [selectedZone, setSelectedZone] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')

  const deleteUser = async (userId) => {
    if (!window.confirm('¿Eliminar este usuario y todas sus entradas asociadas?')) return;
    try {
      const r = await deleteWithAuth(`/api/users/${userId}`);
      if (!r.ok) {
        let text = await r.text().catch(() => '');
        try { text = JSON.parse(text); } catch (e) {}
        console.error('Delete failed response:', text);
        throw new Error(text && text.message ? text.message : 'Error eliminando usuario');
      }
      alert('Usuario eliminado correctamente');
      fetchUsersAndZones();
      fetchList();
    } catch (err) {
      console.error(err);
      alert('Error al eliminar usuario: ' + err.message);
    }
  };

  return (
    <div>
      <nav style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
        <button onClick={() => setActiveTab('filters')} disabled={activeTab === 'filters'}>Filtros y Registros</button>
        <button onClick={() => setActiveTab('zones')} disabled={activeTab === 'zones'}>Zonas</button>
        <button onClick={() => setActiveTab('totals')} disabled={activeTab === 'totals'}>Totales</button>
        <button onClick={() => setActiveTab('createRecord')} disabled={activeTab === 'createRecord'}>Crear Registro</button>
        <button onClick={() => setActiveTab('users')} disabled={activeTab === 'users'}>Usuarios</button>
      </nav>

      {activeTab === 'filters' && (
        <section>
          <h3>Filtros</h3>
          <label>Empleado
            <select value={filterUser} onChange={e => setFilterUser(e.target.value)}>
              <option value="">-- Todos --</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>)}
            </select>
          </label>
          <label>Zona
            <select value={filterZone} onChange={e => setFilterZone(e.target.value)}>
              <option value="">-- Todas --</option>
              {zones.map(z => <option key={z._id} value={z.name}>{z.name}</option>)}
            </select>
          </label>
          <button onClick={() => fetchList()}>Aplicar</button>

          <h3>Registros no pagados</h3>
          {loading ? <p>Cargando...</p> : (
            <div style={{ overflowX: 'auto' }}>
              <div className="tabla">
                <div className="fila cabecera">
                  <div>Empleado</div>
                  <div>Zona</div>
                  <div>Inicio</div>
                  <div>Fin</div>
                  <div>Horas</div>
                  <div>Acción</div>
                </div>
                {list.filter(i => !i.paid).map(i => (
                  <div className="fila" key={i._id}>
                    <div data-label="Empleado">{i.user ? `${i.user.firstName} ${i.user.lastName}` : i.user}</div>
                    <div data-label="Zona">{i.zone}</div>
                    <div data-label="Inicio">
                      {editingRecord === i._id ? (
                        <input
                          type="datetime-local"
                          value={editStart}
                          onChange={(e) => setEditStart(e.target.value)}
                        />
                      ) : (
                        new Date(i.start).toLocaleString()
                      )}
                    </div>
                    <div data-label="Fin">
                      {editingRecord === i._id ? (
                        <input
                          type="datetime-local"
                          value={editEnd}
                          onChange={(e) => setEditEnd(e.target.value)}
                        />
                      ) : (
                        new Date(i.end).toLocaleString()
                      )}
                    </div>
                    <div data-label="Horas">{(i.durationHours || 0).toFixed(2)}</div>
                    <div data-label="Acción" style={{display: 'flex', flexDirection: 'column'}}>
                      {editingRecord === i._id ? (
                        <>
                          <button onClick={saveEdit}>Guardar</button>
                          <button onClick={cancelEdit} style={{ marginLeft: 8 }}>Cancelar</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => togglePaid(i._id, i.paid)}>Marcar pagado</button>
                          <button onClick={() => handleEdit(i)}>Editar</button>
                          <button onClick={() => handleDelete(i._id)}>Eliminar</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h3>Registros pagados</h3>
          {loading ? <p>Cargando...</p> : (
            <div style={{ overflowX: 'auto' }}>
              <div className="tabla">
                <div className="fila cabecera">
                  <div>Empleado</div>
                  <div>Zona</div>
                  <div>Inicio</div>
                  <div>Fin</div>
                  <div>Horas</div>
                  <div>Acción</div>
                </div>
                {list.filter(i => i.paid).map(i => (
                  <div className="fila" key={i._id}>
                    <div data-label="Empleado">{i.user ? `${i.user.firstName} ${i.user.lastName}` : i.user}</div>
                    <div data-label="Zona">{i.zone}</div>
                    <div data-label="Inicio">{new Date(i.start).toLocaleString()}</div>
                    <div data-label="Fin">{new Date(i.end).toLocaleString()}</div>
                    <div data-label="Horas">{(i.durationHours || 0).toFixed(2)}</div>
                    <div data-label="Acción" style={{display: 'flex', flexDirection: 'column'}}>
                      <button onClick={() => togglePaid(i._id, i.paid)}>Marcar no pagado</button>
                      <button onClick={() => handleDelete(i._id)}>Eliminar</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'zones' && (
        <section>
          <h3>Gestionar zonas</h3>
          <form onSubmit={createZone} style={{ marginBottom: 12 }}>
            <input placeholder="Nueva zona" value={newZone} onChange={e => setNewZone(e.target.value)} />
            <button type="submit">Crear zona</button>
          </form>
          {zones.length === 0 ? (
            <p>No hay zonas disponibles.</p>
          ) : (
            <div className="tabla">
              <div className="fila cabecera">
                <div>Zona</div>
                <div>Acción</div>
              </div>
              {zones.map((z) => (
                <div className="fila" key={z._id}>
                  <div data-label="Zona">{z.name}</div>
                  <div data-label="Acción">
                    <button onClick={() => deleteZone(z._id)}>Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {zoneMessage && <div style={{ color: zoneMessage.type === 'error' ? 'crimson' : 'green' }}>{zoneMessage.text}</div>}
        </section>
      )}

      {activeTab === 'totals' && (
        <section>
          <h3>Totales</h3>

          <h3>Totales por empleado</h3>
          <div className="tabla">
            <div className="fila cabecera">
              <div>Empleado</div>
              <div>Horas totales</div>
              <div>Horas pendientes por pagar</div>
              <div>Registros</div>
            </div>
            {usersTotals.map(u => (
              <div className="fila" key={u._id}>
                <div data-label="Empleado">{u.firstName} {u.lastName}</div>
                <div data-label="Horas totales">{(u.totalHours || 0).toFixed(2)}</div>
                <div data-label="Horas pendientes por pagar">{(u.pendingHours || 0).toFixed(2)}</div>
                <div data-label="Registros">{u.count || 0}</div>
              </div>
            ))}
          </div>

          <h3>Totales por zona</h3>
          <div className="tabla">
            <div className="fila cabecera">
              <div>Zona</div>
              <div>Horas totales</div>
              <div>Horas pendientes por pagar</div>
              <div>Registros</div>
            </div>
            {zoneTotals.map(z => (
              <div className="fila" key={z._id}>
                <div data-label="Zona">{z._id}</div>
                <div data-label="Horas totales">{(z.totalHours || 0).toFixed(2)}</div>
                <div data-label="Horas pendientes por pagar">{(z.pendingHours || 0).toFixed(2)}</div>
                <div data-label="Registros">{z.count || 0}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'createRecord' && (
        <section>
          <h3>Crear Registro</h3>
          <form onSubmit={async (e) => {
            e.preventDefault();
            try {
              const res = await postJson('/api/workhours', {
                user: selectedUser,
                zone: selectedZone,
                start: new Date(startTime).toISOString(),
                end: new Date(endTime).toISOString(),
              });
              if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || 'Error creando registro');
              }
              alert('Registro creado exitosamente');
              setSelectedUser('')
              setSelectedZone('')
              setStartTime('')
              setEndTime('')
              fetchList()
            } catch (err) {
              console.error(err);
              alert('Error al crear el registro: ' + err.message);
            }
          }}>
            <label>Usuario
              <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)} required>
                <option value="">-- Seleccionar usuario --</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.firstName} {u.lastName}</option>
                ))}
              </select>
            </label>
            <br />
            <label>Zona
              <select value={selectedZone} onChange={(e) => setSelectedZone(e.target.value)} required>
                <option value="">-- Seleccionar zona --</option>
                {zones.map((z) => (
                  <option key={z._id} value={z.name}>{z.name}</option>
                ))}
              </select>
            </label>
            <br />
            <label>Inicio
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </label>
            <br />
            <label>Fin
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </label>
            <br />
            <button type="submit">Crear Registro</button>
          </form>
        </section>
      )}

      {activeTab === 'users' && (
        <section>
          <h3>Gestión de Usuarios</h3>
          {users.length === 0 ? (
            <p>No hay usuarios disponibles.</p>
          ) : (
            <div className="tabla">
              <div className="fila cabecera">
                <div>Nombre y Apellido</div>
                <div>Nombre de Usuario</div>
                <div>Acción</div>
              </div>
              {users.map((user) => (
                <div className="fila" key={user._id}>
                  <div data-label="Nombre y Apellido">{user.firstName} {user.lastName}</div>
                  <div data-label="Nombre de Usuario">{user.username}</div>
                  <div data-label="Acción" style={{display: 'flex', flexDirection: 'column'}}>
                    <button onClick={() => deleteUser(user._id)}>Eliminar</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
