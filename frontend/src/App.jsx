import React, { useEffect, useState } from 'react'
import { fetchAssets, createAsset, updateAsset, deleteAsset } from './api'

const emptyForm = {
  name: '',
  category: 'General',
  serial_number: '',
  purchase_date: '',
  cost: '',
  owner: '',
  location: '',
  status: 'Active',
  notes: ''
}

function AssetForm({ onSubmit, loading, defaultValues = emptyForm, onCancel }) {
  const [form, setForm] = useState(defaultValues)
  useEffect(() => setForm(defaultValues), [defaultValues])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = { ...form }
    if (payload.cost === '') payload.cost = null
    onSubmit(payload)
  }

  return (
    <form onSubmit={handleSubmit} style={styles.card}>
      <h2 style={styles.h2}>{defaultValues?.id ? 'Edit Asset' : 'Add New Asset'}</h2>
      <div style={styles.grid}>
        {['name','category','serial_number','purchase_date','cost','owner','location','status'].map((field) => (
          <div key={field} style={styles.field}>
            <label style={styles.label}>{field.replace('_',' ')}</label>
            <input
              name={field}
              value={form[field] ?? ''}
              onChange={handleChange}
              placeholder={field}
              style={styles.input}
              type={field === 'purchase_date' ? 'date' : field === 'cost' ? 'number' : 'text'}
              step={field === 'cost' ? '0.01' : undefined}
            />
          </div>
        ))}
        <div style={{gridColumn: '1 / -1', ...styles.field}}>
          <label style={styles.label}>notes</label>
          <textarea name="notes" value={form.notes ?? ''} onChange={handleChange} placeholder="notes" style={styles.textarea} />
        </div>
      </div>
      <div style={styles.actions}>
        <button disabled={loading} type="submit" style={styles.primaryBtn}>
          {loading ? 'Saving...' : (defaultValues?.id ? 'Update' : 'Create')}
        </button>
        {onCancel && <button type="button" onClick={onCancel} style={styles.secondaryBtn}>Cancel</button>}
      </div>
    </form>
  )
}

function App() {
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    let ignore = false
    setLoading(true)
    setError('')
    fetchAssets({ q })
      .then(data => { if(!ignore) setItems(data.items) })
      .catch(err => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false))
    return () => { ignore = true }
  }, [q])

  async function handleCreate(payload) {
    try {
      setLoading(true)
      const created = await createAsset(payload)
      setItems(prev => [created, ...prev])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdate(payload) {
    try {
      setLoading(true)
      const updated = await updateAsset(editing.id, payload)
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
      setEditing(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this asset?')) return
    try {
      setLoading(true)
      await deleteAsset(id)
      setItems(prev => prev.filter(i => i.id !== id))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.h1}>Asset Management</h1>
        <input
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Search assets..."
          style={styles.search}
        />
      </header>

      {error && <div style={styles.error}>{error}</div>}

      {editing ? (
        <AssetForm
          defaultValues={editing}
          onSubmit={handleUpdate}
          loading={loading}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <AssetForm onSubmit={handleCreate} loading={loading} />
      )}

      <div style={styles.card}>
        <h2 style={styles.h2}>Assets</h2>
        {loading && <div>Loading...</div>}
        {!loading && items.length === 0 && <div>No assets yet</div>}
        {!loading && items.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Serial</th>
                <th>Owner</th>
                <th>Location</th>
                <th>Status</th>
                <th>Cost</th>
                <th>Purchase Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(a => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td>{a.category}</td>
                  <td>{a.serial_number}</td>
                  <td>{a.owner}</td>
                  <td>{a.location}</td>
                  <td>{a.status}</td>
                  <td>{a.cost}</td>
                  <td>{a.purchase_date}</td>
                  <td>
                    <button style={styles.linkBtn} onClick={() => setEditing(a)}>Edit</button>
                    <button style={styles.linkBtn} onClick={() => handleDelete(a.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <footer style={styles.footer}>
        <small>Backend: Flask + SQLite | Frontend: React + Vite</small>
      </footer>
    </div>
  )
}

const styles = {
  container: { maxWidth: 1100, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  h1: { margin: 0 },
  search: { flex: 1, padding: 10, border: '1px solid #ddd', borderRadius: 8 },
  card: { background: 'white', padding: 16, borderRadius: 16, boxShadow: '0 4px 18px rgba(0,0,0,0.06)', marginBottom: 16 },
  h2: { marginTop: 0 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 13, opacity: 0.7 },
  input: { padding: 10, border: '1px solid #ddd', borderRadius: 8 },
  textarea: { padding: 10, border: '1px solid #ddd', borderRadius: 8, minHeight: 70 },
  actions: { display: 'flex', gap: 10, marginTop: 8 },
  primaryBtn: { padding: '10px 14px', borderRadius: 10, border: '1px solid #222', background: '#111', color: 'white' },
  secondaryBtn: { padding: '10px 14px', borderRadius: 10, border: '1px solid #ccc', background: 'white' },
  error: { background: '#ffe5e5', border: '1px solid #ffb3b3', color: '#b30000', padding: 12, borderRadius: 12, marginBottom: 12 },
  table: { width: '100%', borderCollapse: 'collapse' },
  linkBtn: { padding: '6px 10px', marginRight: 8, borderRadius: 8, border: '1px solid #ddd', background: 'white' },
  footer: { textAlign: 'center', marginTop: 24, opacity: 0.7 }
}

export default App