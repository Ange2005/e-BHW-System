import { useState } from 'react'
import { qs, useFetch } from '../../api'
import { Empty, Err, PARENT_TYPES, TYPES, bind, d10 } from '../../components/ui'
import '../../styles/reports.css'

// WBS 4.1.1 / 4.2.1 — Resident and medical reports (Julius P. Quijano)
function ResidentReport({ medical = false }) {
  const [f, setF] = useState({
    type: '', is4Ps: '', from: '', to: ''
  })

  const set = bind(f, setF)
  const { data, error } = useFetch('/residents' + qs(f))

  // WBS 4.1.1 — Resident Information Report
  const residentRows = (data || []).map(r => [
    r.residentId,
    r.name,
    TYPES[r.type],
    d10(r.birthdate),
    r.address || '',
    r.contact || '',
    r.is4Ps ? 'YES' : 'NO',
    (r.children || []).map(c => c.name).join('; ')
  ])

  // WBS 4.2.1 — Medical Records Report (Julius P. Quijano)
  const medicalRows = (data || []).flatMap(r =>
    [r, ...(r.children || [])].flatMap(p =>
      (p.records || []).map(m => [
        r.residentId,
        p.name,
        d10(m.date),
        m.weight ?? '',
        m.height ?? '',
        m.bp ?? '',
        m.condition ?? '',
        m.medication ?? '',
        m.notes ?? ''
      ])
    )
  )

  const rows = medical ? medicalRows : residentRows

  const head = medical
    ? [
        'Resident ID', 'Patient Name', 'Date',
        'Weight', 'Height', 'Blood Pressure',
        'Condition', 'Medication', 'Notes'
      ]
    : [
        'Resident ID', 'Name', 'Category',
        'Birthdate / Due Date', 'Address',
        'Contact', '4Ps Membership', 'Children'
      ]

  const download = () => {
    const csv = [head, ...rows].map(row =>
      row.map(c => {
        let value = String(c ?? '')
        if (/^[\s]*[=+\-@]/.test(value))
          value = "'" + value
        return `"${value.replaceAll('"', '""')}"`
      }).join(',')
    ).join('\n')

    const a = document.createElement('a')
    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' })
    )

    a.href = url
    a.download = `${medical ? 'medical' : 'resident'}-report-${new Date().toLocaleDateString('en-CA')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <h2>
        {medical
          ? 'Medical Records Report'
          : 'Resident Information Report'}
      </h2>

      <div className="card filters no-print">
        <label className="field">
          <span>Resident Category</span>
          <select value={f.type} onChange={set('type')}>
            <option value="">All categories</option>
            {Object.entries(PARENT_TYPES).map(([k, v]) =>
              <option key={k} value={k}>{v}</option>
            )}
          </select>
        </label>

        <label className="field">
          <span>4Ps Membership</span>
          <select value={f.is4Ps} onChange={set('is4Ps')}>
            <option value="">All residents</option>
            <option value="true">4Ps members</option>
            <option value="false">Non-members</option>
          </select>
        </label>

        <label className="field">
          <span>Registered from</span>
          <input type="date" value={f.from}
            onChange={set('from')} />
        </label>

        <label className="field">
          <span>Registered to</span>
          <input type="date" value={f.to}
            onChange={set('to')} />
        </label>
      </div>

      <Err msg={error} />

      <div className="card">
        <div className="row between no-print"
          style={{ marginBottom: 10 }}>

          <b>
            {medical ? 'Total medical records' : 'Total residents'}:
            {' '}{rows.length}
          </b>

          <div className="row">
            <button className="btn ghost sm"
              onClick={download} disabled={!rows.length}>
              Download CSV
            </button>

            <button className="btn sm"
              onClick={() => window.print()}>
              Print
            </button>
          </div>
        </div>

        {!data ? (
          <Empty>Loading...</Empty>
        ) : !rows.length ? (
          <Empty>No records match these filters.</Empty>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {head.map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>

              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) =>
                      <td key={j}>{c}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}

export default function Reports() {
  const [kind, setKind] = useState('residents')

  const reports = {
    residents: 'Resident Information Report',
    medical: 'Medical Records Report',
    vaccinations: 'Vaccination Report',
    distribution: 'Medicine Distribution Report'
  }

  return (
    <>
      <div className="card filters no-print">
        <select value={kind}
          onChange={e => setKind(e.target.value)}>
          {Object.entries(reports).map(([k, label]) =>
            <option key={k} value={k}>{label}</option>
          )}
        </select>
      </div>

      {kind === 'residents' || kind === 'medical'
        ? <ResidentReport medical={kind === 'medical'} />
        : <OtherReport key={kind} kind={kind} />}
    </>
  )
}

// WBS 4.3.1 / 4.4.1 — Vaccination and distribution reports (Julius P. Quijano)
// WBS 4.5.1 — Personnel report pending revised role requirements.

function OtherReport({ kind }) {
  const endpoints = {
    vaccinations: '/vaccinations',
    distribution: '/medicine/administrations'
  }

  const { data, error } = useFetch(endpoints[kind])

  const rows = (data || []).flatMap(r =>
    kind === 'vaccinations'
      ? (r.schedule || []).flatMap(s =>
          (s.vaccines || []).map(v => [
            r.name,
            v.name,
            s.dueDate,
            v.givenOn || '',
            v.status === 'done'
              ? 'Completed'
              : 'Pending / incomplete'
          ])
        )
      : [[
          r.resident?.name || '',
          r.batch?.name || '',
          r.quantity,
          r.batch?.unit || '',
          r.staff?.name || '',
          r.date
        ]]
  )

  const headers = {
    vaccinations: [
      'Child', 'Vaccine', 'Due Date',
      'Given On', 'Status'
    ],
    distribution: [
      'Resident', 'Medicine / Vitamin',
      'Quantity', 'Unit', 'Personnel', 'Date'
    ]
  }[kind]

  return (
    <>
      <h2>
        {kind === 'vaccinations'
          ? 'Vaccination Report'
          : 'Medicine Distribution Report'}
      </h2>

      <Err msg={error} />

      <div className="card scroll">
        <div className="row between no-print">
          <b>Total: {rows.length}</b>

          <button className="btn"
            onClick={() => window.print()}>
            Print
          </button>
        </div>

        {!data ? (
          <Empty>Loading...</Empty>
        ) : rows.length ? (
          <table>
            <thead>
              <tr>
                {headers.map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>

            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) =>
                    <td key={j}>{v}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>No records available.</Empty>
        )}
      </div>
    </>
  )
}
