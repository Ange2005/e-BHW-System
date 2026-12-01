import { useState } from 'react'
import { qs, useFetch } from '../../api'
import { Empty, Err, PARENT_TYPES, TYPES, bind, d10 } from '../../components/ui'
import '../../styles/reports.css'

export default function MedicalReport() {
  const medical = true
  const [f, setF] = useState({
    type: '', is4Ps: '', from: '', to: ''
  })

  const set = bind(f, setF)
  const { data, error } = useFetch('/reports/medical' + qs(f))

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

  const rows = medicalRows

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

