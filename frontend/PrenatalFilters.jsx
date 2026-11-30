import { useState, useEffect, useRef } from 'react'
import { api } from '../../../api'
import { Err } from '../../../components/ui'
import { CATEGORIES, STATUSES } from '../../../components/ScheduleForm'
export function Filters({staff,f,set,category,setF}) { return (
      <div className="sch-filters">
        {staff && (
          <input type="search" placeholder="Search name or resident ID" value={f.q} onChange={set('q')} />
        )}
        <input type="date" value={f.date} onChange={set('date')} aria-label="Filter by date" />
        {!category && (
          <select value={f.category} onChange={set('category')} aria-label="Filter by service type" >
            <option value="">All types</option>
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        )}
        <select value={f.status} onChange={set('status')} aria-label="Filter by status" >
          <option value="">All statuses</option>
          {STATUSES.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="btn ghost" onClick={() => setF({ q: '', date: '', category: category || '', status: '' })} >Clear filters</button>
      </div>
 ) }
export function useStatus({reload,setMsg,setSaved}) {
  const [confirmation, setConfirmation] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [confirmError, setConfirmError] = useState('')
  const confirmDialog = useRef(null)
  useEffect(() => {
    if (confirmation && !confirmDialog.current?.open) confirmDialog.current?.showModal()
  }, [confirmation])

  // WBS 1.2.2 / 1.3.2 / 1.4.2
  // Assigned to: Angelyn D. Bagunas
  // Search, filter and confirm status updates
  const changeStatus = (s, status) => {
    if (status === s.status) return
    setConfirmError('')
    setConfirmation({ schedule: s, status })
  }
  const confirmStatus = async () => {
    if (!confirmation || updating) return
    setUpdating(true)
    setConfirmError('')
    setMsg('')
    setSaved('')
    try {
      await api(`/schedules/${confirmation.schedule._id}`, {
        method: 'PUT', body: { status: confirmation.status }
      })
      setConfirmation(null)
      setSaved('Schedule updated successfully.')
      reload()
    } catch (e) {
      setConfirmError(e.message)
    } finally {
      setUpdating(false)
    }
  }

return {changeStatus, StatusDialog: (<>      {staff && confirmation && (
        <dialog ref={confirmDialog} className="sch-modal"
          style={{ maxWidth: 440 }} aria-labelledby="status-confirm-title"
          onCancel={e => { e.preventDefault(); if (!updating) setConfirmation(null) }}>
          <div className="sch-modal-header">
            <h2 id="status-confirm-title">Confirm status update</h2>
            <button type="button" className="sch-close" aria-label="Close" disabled={updating} onClick={() => setConfirmation(null)}>×</button>
          </div>
          <div className="sch-modal-body">
            <p>Are you sure you want to update this appointment's status?</p>
            <div style={{ background: '#edf3fa', padding: 16, borderRadius: 8, margin: '16px 0', color: '#111827' }}>
              <b>{confirmation.schedule.child?.name || confirmation.schedule.resident?.name || 'Appointment'}</b>
              <p>{CATEGORIES[confirmation.schedule.category]}</p>
              <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
                <span className={`sch-status ${confirmation.schedule.status.toLowerCase()}`}>{confirmation.schedule.status}</span>
                <span>→</span>
                <span className={`sch-status ${confirmation.status.toLowerCase()}`}>{confirmation.status}</span>
              </div>
            </div>
            <Err msg={confirmError} />
          </div>
          <div className="sch-modal-footer">
            <button type="button" className="btn ghost" disabled={updating} onClick={() => setConfirmation(null)}>Cancel</button>
            <button type="button" className="btn" disabled={updating} onClick={confirmStatus}>{updating ? 'Updating...' : 'Confirm update'}</button>
          </div>
        </dialog>
      )}
</>)}
}
