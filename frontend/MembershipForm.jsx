import { useState } from 'react'
import { api, qs, useFetch } from '../api'
import '../styles/profile.css'
import { Avatar, Empty, Err, Field, Flag, PARENT_TYPES, TYPES, bind, d10, today } from './ui'

const capitalize = value => String(value || '').replace(/\b\w/g, c => c.toUpperCase())
const formatDate = value => {
  if (!value) return 'Not provided'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? 'Not provided' : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

// WBS 2.4.1 — Resident form and membership (Antonio Juan Tena)
export default function ResidentForm({ initial, onDone, onCancel, membershipOnly = false }) {
  const [f, setF] = useState(initial ? { ...initial, birthdate: d10(initial.birthdate) } : { name: '', type: 'adult', birthdate: '', address: '', contact: '', is4Ps: false })
  const [error, setError] = useState('')
  const set = bind(f, setF)
  const submit = async (e) => {
    e.preventDefault()
    try {
      await api(initial ? `/residents/${initial._id}` : '/residents', { method: initial ? 'PUT' : 'POST', body: membershipOnly && initial ? { is4Ps: f.is4Ps } : f })
      onDone()
    } catch (err) { setError(err.message) }
  }
  return (
    <form className="card" onSubmit={submit}>
      <h3>{initial ? 'Update resident' : 'Add resident'}</h3>
      <div className="grid">
        {!(membershipOnly && initial) && <>
        <Field label="Full name"><input required value={f.name} onChange={set('name')} /></Field>
        <Field label="Category">
          <select value={f.type} onChange={set('type')}>{Object.entries(PARENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </Field>
        <Field label={f.type === 'pregnant' ? 'Expected due date' : 'Birthdate'}><input type="date" required value={f.birthdate} onChange={set('birthdate')} /></Field>
        <Field label="Address / Purok"><input value={f.address || ''} onChange={set('address')} /></Field>
        <Field label="Contact"><input value={f.contact || ''} onChange={set('contact')} /></Field>
        </>}
        <Field label="4Ps member">
          <select value={f.is4Ps ? 'YES' : 'NO'} onChange={(e) => setF({ ...f, is4Ps: e.target.value === 'YES' })}><option>NO</option><option>YES</option></select>
        </Field>
      </div>
      <Err msg={error} />
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn">Save resident</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

