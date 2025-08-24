const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

export async function fetchAssets({ q = '', page = 1, page_size = 50 } = {}) {
  const params = new URLSearchParams({ q, page, page_size })
  const res = await fetch(`${API_BASE}/api/assets?` + params.toString())
  if (!res.ok) throw new Error('Failed to fetch assets')
  return res.json()
}

export async function createAsset(payload) {
  const res = await fetch(`${API_BASE}/api/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to create')
  return res.json()
}

export async function updateAsset(id, payload) {
  const res = await fetch(`${API_BASE}/api/assets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to update')
  return res.json()
}

export async function deleteAsset(id) {
  const res = await fetch(`${API_BASE}/api/assets/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete')
  return res.json()
}