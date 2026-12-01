import { useState } from 'react'
import { qs, useFetch } from '../../api'
import { Empty, Err, PARENT_TYPES, TYPES, bind, d10 } from '../../components/ui'
import '../../styles/reports.css'

export default function VaccinationReport() {
  const kind = "vaccinations"
  const endpoints = {
    vaccinations: '/reports/vaccination',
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
