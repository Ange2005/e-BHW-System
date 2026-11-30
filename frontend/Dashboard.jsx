import { useFetch } from '../../../api'
import { Err, Empty } from '../../../components/ui'

// ==================================================
// WBS 1.1.1 — Nurse Dashboard Summaries
// Assigned to: Angelyn D. Bagunas
// ==================================================

export default function NurseDashboard() {
  const { data, error } = useFetch('/medicine/dashboard')
  const schedules = data?.schedules || []

  const categories = [
    ['Children’s vaccination', 'vaccination', '💉', 'blue'],
    ['Prenatal checkups', 'prenatal', '♡', 'pink'],
    ['4Ps checkups', '4ps', '♧', 'green']
  ]

  const alerts = [
    ['Low stock', data?.lowStock, 'warning'],
    ['Out of stock', data?.outOfStock, 'danger'],
    ['Near expiry', data?.nearExpiry, 'warning'],
    ['Expired', data?.expired, 'danger']
  ]

  const statuses = [
    ['Scheduled', data?.counts?.[0], 'blue'],
    ['Completed', data?.counts?.[1], 'green'],
    ['Cancelled', data?.counts?.[2], 'gray']
  ]

  const total = statuses.reduce(
    (sum, [, value]) => sum + Number(value || 0), 0
  )

  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'Asia/Manila'
  })

  const formatDate = value => {
    if (!value) return '—'

    const parsed = new Date(
      String(value).slice(0, 10) + 'T00:00:00'
    )

    return Number.isNaN(parsed.getTime())
      ? value
      : parsed.toLocaleDateString('en-US', {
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

    return `${String(h % 12 || 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }

  return (
    <div className="nd-dashboard">

      <header className="nd-header">
        <div>
          <h2>Nurse Dashboard</h2>
          <p>Overview of health services and medicine inventory.</p>
        </div>

        <span className="nd-date">▦ {date}</span>
      </header>

      <Err msg={error} />

      {!data && !error && (
        <Empty>Loading dashboard…</Empty>
      )}

      {data && <>
        {/* Upcoming Health Services */}

        <h3 className="nd-label">
          Upcoming health services
        </h3>

        <div className="nd-grid">
          {categories.map(([label, key, icon, color]) => (
            <div className="nd-card nd-metric" key={key}>

              <div className={`nd-icon ${color}`}>
                {icon}
              </div>

              <div>
                <span>{label}</span>

                <strong>
                  {schedules.filter(
                    s => s.category === key
                  ).length}
                </strong>
              </div>

            </div>
          ))}
        </div>

        {/* Medicine Inventory Overview */}

        <h3 className="nd-label">
          Medicine inventory overview
        </h3>

        <div className="nd-inventory">

          <div className="nd-card nd-stock">

            <div className="nd-metric">

              <div className="nd-icon blue">▣</div>

              <div>
                <span>Available stock units</span>

                <strong className="nd-stock-number">
                  {data.stock ?? '—'}
                </strong>
              </div>

            </div>

            <div className="nd-stock-bottom">

              <div>
                <span>Medicine batches</span>
                <strong>{data.batchCount ?? '—'}</strong>
              </div>

              <div>
                <span>Administration records</span>
                <strong>{data.administrations ?? '—'}</strong>
              </div>

            </div>
          </div>

          {/* Inventory Alerts */}

          <div className="nd-card nd-alerts">

            <h3>Inventory alerts</h3>

            {alerts.map(([label, value, color]) => {
              const statusColor = value == null
                ? 'gray'
                : Number(value) > 0
                  ? color
                  : 'green'

              return (
                <div className="nd-alert-row" key={label}>

                  <span>
                    <i className={`nd-dot ${statusColor}`} />
                    {label}
                  </span>

                  <small className={`nd-badge ${statusColor}`}>
                    {value == null
                      ? 'Unavailable'
                      : Number(value) > 0
                        ? `${value} ${Number(value) === 1 ? 'item' : 'items'}`
                        : 'All clear'}
                  </small>

                </div>
              )
            })}

          </div>
        </div>

        {/* Schedule Status */}

        <h3 className="nd-label">
          Schedule status · All records
        </h3>

        <div className="nd-progress">
          {statuses.map(([label, value, color]) => (
            <div
              key={label}
              className={color}
              style={{
                width: `${total
                  ? Number(value || 0) / total * 100
                  : 0}%`
              }}
            />
          ))}
        </div>

        <div className="nd-grid">

          {statuses.map(([label, value, color]) => (
            <div className="nd-card nd-status" key={label}>

              <span>
                <i className={`nd-dot ${color}`} />
                {label}
              </span>

              <strong>{value ?? '—'}</strong>

            </div>
          ))}

        </div>

        {/* Upcoming Schedules Table */}

        <div className="nd-card nd-table">

          <h3>Upcoming schedules</h3>

          {schedules.length ? (

            <div className="scroll">
              <table>

                <thead>
                  <tr>
                    {[
                      'Resident',
                      'Service',
                      'Date',
                      'Time',
                      'Location'
                    ].map(label => (
                      <th key={label}>{label}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {schedules.map(s => {
                    const category = categories.find(
                      x => x[1] === s.category
                    )

                    return (
                      <tr key={s.id}>

                        <td>
                          <b>{s.resident?.name || '—'}</b>
                        </td>

                        <td>
                          <small className={`nd-badge ${category?.[3] || 'gray'}`}>
                            {category?.[0] || s.service}
                          </small>
                        </td>

                        <td>{formatDate(s.date)}</td>
                        <td>{formatTime(s.time)}</td>
                        <td>{s.location || '—'}</td>

                      </tr>
                    )
                  })}
                </tbody>

              </table>
            </div>

          ) : (
            <Empty>No upcoming schedules.</Empty>
          )}

        </div>
      </>}

    </div>
  )
}

