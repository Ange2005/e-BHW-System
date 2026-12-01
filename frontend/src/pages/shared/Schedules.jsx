import { useState, useEffect, useRef } from 'react'
import { api, qs, useFetch } from '../../api'
import { Empty, Err, Field, Flag, bind, d10, today } from '../../components/ui'
const CATEGORIES = {
  vaccination: "Children's vaccination",
  prenatal: 'Prenatal checkup',
  '4ps': '4Ps checkup',
  checkup: 'General checkup'
}
const TITLES = {
  vaccination: "Children’s Vaccination Schedules",
  prenatal: 'Prenatal Checkup Schedules',
  '4ps': '4Ps Beneficiaries’ Checkup Schedules'
}
const STATUSES = ['Scheduled', 'Completed', 'Cancelled']
// WBS 1.2.1 / 1.3.1 / 1.4.1 / 2.2.1
// Schedule add/edit form
// Assigned to: Angelyn D. Bagunas / Antonio Juan Tena
function ScheduleForm({
  initial, residents, onDone, onCancel, category
}) {
  const dialog = useRef(null)
  const [f, setF] = useState(initial ? {
    ...initial,
    resident: initial.resident?._id ?? initial.residentRef,
    child: initial.child?._id ?? initial.childRef ?? '',
    date: d10(initial.date),
    time: String(initial.time || '08:00').slice(0, 5)
  } : {
    resident: '',
    child: '',
    category: category || 'checkup',
    service: '',
    date: today(),
    time: '08:00',
    location: '',
    remarks: ''
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = bind(f, setF)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const eligibleResidents = residents.filter(r =>
    f.category === 'prenatal' ? r.type === 'pregnant'
      : f.category === '4ps' ? r.is4Ps
      : f.category === 'vaccination' ? r.children?.length
      : true
  )
  const children = residents.find(
    r => String(r._id) === String(f.resident)
  )?.children ?? []
  const submit = async e => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      await api(
        initial ? `/schedules/${initial._id}` : '/schedules',
        {
          method: initial ? 'PUT' : 'POST',
          body: {
            ...f,
            child: ['prenatal', '4ps'].includes(f.category)
              ? ''
              : f.child
          }
        }
      )
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <dialog
      ref={dialog}
      className="sch-modal"
      onCancel={e => {
        e.preventDefault()
        if (!saving) onCancel()
      }}
    >
      <form onSubmit={submit}>
        <div className="sch-modal-header">
          <div>
            <h2>{initial ? 'Edit Schedule' : 'Add Schedule'}</h2>
            <p>{CATEGORIES[f.category]}</p>
          </div>
          <button type="button" className="sch-close" onClick={onCancel} disabled={saving} aria-label="Close form" >×</button>
        </div>
        <div className="sch-modal-body">
          <h3>Patient information</h3>
          <div className="sch-form-grid">
            {!category && (
              <Field label="Service type">
                <select value={f.category} onChange={e => setF({ ...f, category: e.target.value, resident: '', child: '' })} >
                  {Object.entries(CATEGORIES).map(([k, v]) =>
                    <option key={k} value={k}>{v}</option>
                  )}
                </select>
              </Field>
            )}
            <Field label={ f.category === 'vaccination' ? 'Parent / Guardian' : 'Resident' }>
              <select required value={f.resident} onChange={e => setF({ ...f, resident: e.target.value, child: '' })} >
                <option value="">Select resident...</option>
                {eligibleResidents.map(r => (
                  <option key={r._id} value={r._id}>{r.name} ({r.residentId})</option>
                ))}
              </select>
            </Field>
            {(f.category === 'vaccination' ||
              (!category && f.category === 'checkup')) && (
              <Field label="Child name">
                <select required={f.category === 'vaccination'} value={f.child} onChange={set('child')} disabled={!f.resident} >
                  <option value="">
                    {f.category === 'vaccination'
                      ? 'Select child...'
                      : 'The resident'}
                  </option>
                  {children.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </Field>
            )}
          </div>
          <h3>Appointment details</h3>
          <div className="sch-form-grid">
            <Field label="Date">
              <input type="date" required value={f.date} onChange={set('date')} />
            </Field>
            <Field label="Time">
              <input type="time" required value={f.time} onChange={set('time')} />
            </Field>
            <div className="sch-full">
              <Field label="Location">
                <input required placeholder="Enter appointment location" value={f.location} onChange={set('location')} />
              </Field>
            </div>
            <div className="sch-full">
              <Field label="Service details">
                <input required placeholder="Enter service details" value={f.service} onChange={set('service')} />
              </Field>
            </div>
            <div className="sch-full">
              <Field label="Remarks">
                <textarea rows="2" placeholder="Additional remarks (optional)" value={f.remarks || ''} onChange={set('remarks')} />
              </Field>
            </div>
          </div>
          <Err msg={error} />
        </div>
        <div className="sch-modal-footer">
          <button type="button" className="btn ghost" onClick={onCancel} disabled={saving} >Cancel</button>
          <button className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save schedule'}</button>
        </div>
      </form>
    </dialog>
  )
}
// WBS 1.2.1–1.4.2 / 2.2.1–2.2.2 / 3.3.3
// Shared schedule list, filters and status
// Assigned to: Angelyn D. Bagunas / Antonio Juan Tena / Azhlie D. Ramos
export default function Schedules({ user, category }) {
  const staff = user.role !== 'resident'
  const [f, setF] = useState({
    q: '',
    date: '',
    category: category || '',
    status: ''
  })
  const set = bind(f, setF)
  const filters = { ...f, category: category || f.category }
  const { data, error, reload } = useFetch(
    '/schedules' + qs(filters)
  )
  const { data: residents } = useFetch('/residents')
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [saved, setSaved] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [confirmError, setConfirmError] = useState('')
  const confirmDialog = useRef(null)
  useEffect(() => {
    if (confirmation && !confirmDialog.current?.open) confirmDialog.current?.showModal()
  }, [confirmation])
  const records = data || []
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
  const formatDate = value => {
    if (!value) return '—'
    const date = new Date(d10(value) + 'T00:00:00')
    return Number.isNaN(date.getTime())
      ? d10(value)
      : date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        })
  }
  const formatTime = value => {
    if (!value) return '—'
    const [h, m] = String(value).split(':').map(Number)
    if (!Number.isFinite(h) || !Number.isFinite(m)) {
      return value
    }
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }
  return (
    <div className="sch-page">
      <div className="sch-header">
        <div>
          <h2>
            {TITLES[category] || (
              user.role === 'bhw'
                ? 'Health Schedules'
                : 'Checkup and Vaccination Schedules'
            )}
          </h2>
          <p>
            {staff
              ? 'Manage and monitor patient appointments.'
              : 'View your upcoming health appointments.'}
          </p>
        </div>
        {staff && (
          <button className="btn" onClick={() => setEditing('new')} >+ Add schedule</button>
        )}
      </div>
      {/* Schedule summary cards */}
      <div className="sch-summary">
        {STATUSES.map(status => (
          <div className="sch-stat" key={status}>
            <span>
              <i className={ `sch-dot ${status.toLowerCase()}` } />
              {status}
            </span>
            <strong>
              {data
                ? records.filter(s => s.status === status).length
                : '—'}
            </strong>
          </div>
        ))}
      </div>
      {/* Search and filters */}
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
      <Err msg={error || msg} />
      {saved && (
        <p className="sch-success" role="status">{saved}</p>
      )}
      {/* Schedule records table */}
      <div className="sch-table-card">
        <div className="sch-table-heading">
          <h3>Schedule records</h3>
          <span>{data ? `${records.length} record(s)` : ''}</span>
        </div>
        {error ? (
          <Empty>Unable to load schedules.</Empty>
        ) : !data ? (
          <Empty>Loading schedules...</Empty>
        ) : !records.length ? (
          <Empty>No schedules found.</Empty>
        ) : (
          <div className="sch-table-scroll">
            <table className="sch-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Appointment</th>
                  <th>Service details</th>
                  <th>Status</th>
                  {staff && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {records.map(s => (
                  <tr key={s._id}>
                    <td>
                      <b>
                        {s.child?.name ||
                          s.resident?.name || '—'}
                      </b>
                      {s.child && (
                        <small>Child of {s.resident?.name}</small>
                      )}
                      <Flag r={s.resident} />
                    </td>
                    <td>
                      <b>{formatDate(s.date)}</b>
                      <small>{formatTime(s.time)}</small>
                      <small>{s.location || '—'}</small>
                    </td>
                    <td>
                      <span className={`badge c-${s.category}`}>{CATEGORIES[s.category]}</span>
                      <small>{s.service || '—'}</small>
                      {s.remarks && (
                        <small>Remarks: {s.remarks}</small>
                      )}
                    </td>
                    <td>
                      {staff ? (
                        <select className={ `sch-status ${s.status.toLowerCase()}` } value={s.status} onChange={e => changeStatus(s, e.target.value) } aria-label="Update status" >
                          {STATUSES.map(x => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={ `sch-status ${s.status.toLowerCase()}` }>{s.status}</span>
                      )}
                    </td>
                    {staff && (
                      <td>
                        <div className="sch-actions">
                          <button className="btn ghost sm" onClick={() => setEditing(s)} >Edit</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {staff && confirmation && (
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
      {/* Add and Edit Schedule Modal */}
      {staff && editing && (
        <ScheduleForm
          category={category}
          initial={editing === 'new' ? null : editing}
          residents={residents || []}
          onCancel={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            setMsg('')
            setSaved('Schedule saved successfully.')
            reload()
          }}
        />
      )}
    </div>
  )
}
