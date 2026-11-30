import { useState } from 'react'
import { api, useFetch } from '../api'
import { Empty, Err, Field, Flag, today } from './ui'
import '../styles/interviewee.css'

const monthLabel = (k) => new Date(`${k}-01T00:00`).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })

// WBS 2.3.1 / 2.3.2 — Interview selection and history (Antonio Juan Tena)
export default function Interviewee() {
  const { data: residents } = useFetch('/residents')
  const { data: history, error, reload } = useFetch('/interviews')
  const [month, setMonth] = useState(today().slice(0, 7))
  const [resident, setResident] = useState('')
  const [msg, setMsg] = useState('')
  const [saved, setSaved] = useState('')
  const lastMonth = history?.[0]
  const save = async (e) => {
    e.preventDefault()
    try { await api('/interviews', { method: 'POST', body: { month, resident } }); setResident(''); setMsg(''); setSaved('Interviewee saved successfully'); reload() } catch (err) { setMsg(err.message) }
  }
  return (
    <>
      <h2>Monthly Interviewee Selection</h2>
      <form className="card" onSubmit={save}>
        <div className="grid">
          <Field label="Month"><input type="month" required value={month} onChange={(e) => setMonth(e.target.value)} /></Field>
          <Field label="Resident">
            <select required value={resident} onChange={(e) => setResident(e.target.value)}>
              <option value="">Select…</option>
              {(residents || []).map((r) => <option key={r._id} value={r._id}>{r.name} ({r.residentId}){r.is4Ps ? ' — 4Ps' : ''}</option>)}
            </select>
          </Field>
        </div>
        {lastMonth && <p className="muted">Latest saved: {monthLabel(lastMonth.month)} — {lastMonth.resident?.name}. The same person can’t be chosen in two consecutive months.</p>}
        <Err msg={error || msg} /><p role="status">{saved}</p>
        <button className="btn">Save interviewee</button>
      </form>
    </>
  )
}
