import { useState } from 'react'
import { api, qs, useFetch } from '../../api'
import { Field, Err, Empty } from '../../components/ui'

const labels = {
  name: 'Medicine Name', strength: 'Strength',
  form: 'Dosage Form', batch: 'Batch Number',
  unit: 'Unit', quantity: 'Quantity',
  reorder: 'Reorder Level', expiry: 'Expiration Date',
  status: 'Stock Status', expiryStatus: 'Expiry Status',
  reason: 'Correction Reason', residentRef: 'Resident',
  batchId: 'Medicine', date: 'Date Dispensed',
  remarks: 'Remarks'
}

const hints = {
  name: 'e.g. Paracetamol',
  strength: 'e.g. 500 mg',
  batch: 'e.g. BATCH-001',
  unit: 'Inventory unit'
}

const units = {
  Tablet: 'tablet', Capsule: 'capsule',
  Syrup: 'bottle', Suspension: 'bottle',
  Drops: 'bottle', Injection: 'vial',
  Cream: 'tube', Other: ''
}

const medicineLabel = r =>
  [r.name, r.strength, r.form].filter(Boolean).join(' ')

// WBS 1.5.1 / 1.5.2 / 1.6.1 / 1.6.2 — Inventory and administration (Angelyn D. Bagunas)
export default function Medicine({ mode = 'batches' }) {
  const batch = mode === 'batches'
  const path = '/medicine/' + mode

  // WBS 1.5.2 / 1.6.2 — Angelyn D. Bagunas: inventory and administration filters.
  const [filters, F] = useState({
    q: '', status: '', from: '', to: ''
  })

  const [edit, E] = useState(null)
  const [msg, M] = useState('')
  const [busy, B] = useState(false)
  const [residentSearch, setResidentSearch] = useState('')
  const [showResidents, setShowResidents] = useState(false)

  const { data, error, reload } = useFetch(path + qs(filters))
  const { data: residents } = useFetch('/residents')
  const { data: batches, reload: refresh } =
    useFetch('/medicine/batches')

  const keys = batch
    ? ['name', 'strength', 'form', 'batch', 'unit',
       'quantity', 'reorder', 'expiry']
    : ['residentRef', 'batchId', 'quantity', 'date', 'remarks']

  const change = (key, value) => {
    E(prev => ({
      ...prev,
      [key]: value,
      ...(key === 'form' ? { unit: units[value] || '' } : {})
    }))
  }

  const add = () => {
    E(Object.fromEntries(keys.map(k => [k, ''])))
    setResidentSearch('')
    setShowResidents(false)
    M('')
  }

  const filteredResidents = (residents || []).filter(r =>
    `${r.name || ''} ${r.residentId || ''}`
      .toLowerCase()
      .includes(residentSearch.trim().toLowerCase())
  )

  const selectResident = r => {
    change('residentRef', r.id)
    setResidentSearch(r.name)
    setShowResidents(false)
  }

  const editRecord = r => {
    E({ ...r })
    M('')
    setResidentSearch(r.resident
      ? r.resident.name
      : '')
    setShowResidents(false)
  }

  // WBS 1.5.1 / 1.6.1 — Angelyn D. Bagunas: save records and refresh stock.
  const save = async e => {
    e.preventDefault()
    if (busy) return

    if (!batch && !edit.residentRef) {
      M('Please select a registered resident.')
      return
    }

    B(true)
    M('')

    const body = Object.fromEntries(keys.map(k => [k, edit[k]]))
    body.quantity = Number(edit.quantity)

    if (batch) {
      body.reorder = Number(edit.reorder)
      if (edit.id) body.reason = edit.reason || ''
    }

    try {
      await api(path + (edit.id ? '/' + edit.id : ''), {
        method: edit.id ? 'PUT' : 'POST',
        body
      })

      E(null)
      M('Saved successfully')
      reload()
      refresh()
    } catch (e) {
      M(e.message)
    } finally {
      B(false)
    }
  }

  const renderField = k => {
    const value = edit[k] == null ? '' : edit[k]

    // Searchable resident selection
    if (k === 'residentRef') {
      return (
        <div className="resident-search">
          <input
            required
            autoComplete="off"
            placeholder="Search resident name or ID..."
            value={residentSearch}
            onFocus={() => setShowResidents(true)}
            onChange={e => {
              setResidentSearch(e.target.value)
              change('residentRef', '')
              setShowResidents(true)
            }}
            onKeyDown={e => {
              if (e.key === 'Escape') setShowResidents(false)
            }}
          />

          {showResidents && (
            <div className="resident-options">
              {filteredResidents.length ? (
                filteredResidents.map(r => (
                  <button type="button" key={r.id}
                    onClick={() => selectResident(r)}>
                    <strong>{r.name}</strong>
                  </button>
                ))
              ) : (
                <p>{residents
                  ? 'No matching residents'
                  : 'Loading residents...'}</p>
              )}
            </div>
          )}
        </div>
      )
    }

    // Medicine name, strength and dosage form
    if (k === 'batchId') {
      const available = (batches || []).filter(r =>
        (r.name && r.strength && r.form && r.unit && r.batch &&
          Number(r.quantity) > 0 &&
          r.expiryStatus !== 'Expired' &&
          (!edit.date || r.expiry >= edit.date)) ||
        (edit.id && String(r.id) === String(value))
      )

      return (
        <select required value={value}
          onChange={e => change(k, e.target.value)}>

          <option value="">Select medicine</option>

          {available.map(r => {
            const duplicate = available.some(other =>
              other.id !== r.id &&
              medicineLabel(other) === medicineLabel(r)
            )

            return (
              <option key={r.id} value={r.id}>
                {medicineLabel(r)}
                {duplicate ? ` — Batch #${r.batch}` : ''}
              </option>
            )
          })}
        </select>
      )
    }

    if (batch && k === 'form') {
      return (
        <select required value={value}
          onChange={e => change(k, e.target.value)}>
          <option value="">Select dosage form</option>
          {Object.keys(units).map(x => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      )
    }

    return (
      <input
        required={!['remarks', 'reason'].includes(k)}
        placeholder={hints[k] || ''}
        type={['date', 'expiry'].includes(k) ? 'date'
          : ['quantity', 'reorder'].includes(k) ? 'number'
          : 'text'}
        min={k === 'quantity' && !batch ? 1 : 0}
        value={value}
        onChange={e => change(k, e.target.value)}
      />
    )
  }

  const columns = batch
    ? [...keys, 'status', 'expiryStatus']
    : ['Patient', 'Medicine', 'Strength', 'Dosage Form',
       'Quantity Dispensed', 'Unit', 'Date Dispensed',
       'Remarks', 'Staff']

  return (
    <>
      <div className="row between">
        <h2>{batch
          ? 'Medicine Inventory'
          : 'Medicine Administration Records'}</h2>

        <button className="btn" onClick={add}>
          {batch ? 'Add batch' : 'Add record'}
        </button>
      </div>

      <div className="card filters">
        <input
          placeholder={batch
            ? 'Search medicine, strength or batch'
            : 'Search patient, ID or medicine'}
          value={filters.q}
          onChange={e => F({ ...filters, q: e.target.value })}
        />

        {batch ? (
          <select value={filters.status}
            onChange={e => F({ ...filters, status: e.target.value })}>
            {['', 'In Stock', 'Low Stock', 'Out of Stock',
              'Not configured'].map(x => (
              <option key={x} value={x}>
                {x || 'All stock'}
              </option>
            ))}
          </select>
        ) : (
          ['from', 'to'].map(k => (
            <Field key={k} label={k === 'from' ? 'From' : 'To'}>
              <input type="date" value={filters[k]}
                onChange={e => F({
                  ...filters, [k]: e.target.value
                })}/>
            </Field>
          ))
        )}
      </div>

      <Err msg={error}/>
      <p role="status">{msg}</p>

      {edit && (
        <form className="card" onSubmit={save}>
          <h3>
            {edit.id ? 'Edit' : 'Add'} {batch ? 'batch' : 'record'}
          </h3>

          <div className="grid">
            {[...keys, ...(batch && edit.id ? ['reason'] : [])]
              .map(k => (
                <Field key={k}
                  label={!batch && k === 'quantity'
                    ? 'Quantity Dispensed'
                    : labels[k] || k}>
                  {renderField(k)}
                </Field>
              ))}
          </div>

          <button className="btn" disabled={busy}>
            {busy ? 'Saving...' : 'Save'}
          </button>

          {' '}

          <button type="button" className="btn ghost"
            disabled={busy}
            onClick={() => {
              E(null)
              setShowResidents(false)
            }}>
            Cancel
          </button>
        </form>
      )}

      <div className="card scroll">
        {!data || !data.length ? (
          <Empty>{data
            ? 'No matching records'
            : 'Loading...'}</Empty>
        ) : (
          <table>
            <thead>
              <tr>
                {columns.map(k => (
                  <th key={k}>{labels[k] || k}</th>
                ))}
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {data.map(r => (
                <tr key={r.id}>
                  {(batch ? columns.map(k => r[k]) : [
                    r.resident?.name,
                    r.batch?.name,
                    r.batch?.strength,
                    r.batch?.form,
                    r.quantity,
                    r.batch?.unit,
                    r.date,
                    r.remarks,
                    r.staff?.name
                  ]).map((v, i) => (
                    <td key={i}>
                      {v == null || v === '' ? '—' : v}
                    </td>
                  ))}

                  <td>
                    <button className="btn ghost"
                      onClick={() => editRecord(r)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}