import { useState, useEffect, useRef } from 'react'
import { api, qs, useFetch } from '../../api'
import { Empty, Err, Field, Flag, bind, d10, today } from '../../components/ui'
export const CATEGORIES = {
  vaccination: "Children's vaccination",
  prenatal: 'Prenatal checkup',
  '4ps': '4Ps checkup',
  checkup: 'General checkup'
}
export const TITLES = {
  vaccination: "Children’s Vaccination Schedules",
  prenatal: 'Prenatal Checkup Schedules',
  '4ps': '4Ps Beneficiaries’ Checkup Schedules'
}
export const STATUSES = ['Scheduled', 'Completed', 'Cancelled']
// WBS 1.2.1 / 1.3.1 / 1.4.1 / 2.2.1
// Schedule add/edit form
// Assigned to: Angelyn D. Bagunas / Antonio Juan Tena
export default function ScheduleForm({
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
