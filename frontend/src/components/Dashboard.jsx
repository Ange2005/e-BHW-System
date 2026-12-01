
import { useFetch } from '../api'
import { Err, Empty, today } from './ui'

export default function Dashboard({ user }) {
  return user.role === 'resident'
    ? <ResidentDashboard user={user} />
    : <NurseDashboard />
}

// ==================================================
// WBS 1.1.1 — Nurse Dashboard Summaries
// Assigned to: Angelyn D. Bagunas
// ==================================================

function NurseDashboard() {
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

// ==================================================
// WBS 3.4.1 — Resident Dashboard
// Assigned to: Azhlie D. Ramos
// ==================================================

function ResidentDashboard({ user }) {
  const p = useFetch('/residents')
  const s = useFetch('/schedules')
  const n = useFetch('/notifications')
  const v = useFetch('/vaccine-requests')

  const r = p.data?.[0]

  const upcoming = s.data?.filter(
    x => x.status === 'Scheduled' && x.date >= today()
  )

  const formatDate = date => {
    if (!date) return 'Not specified'

    const d = new Date(`${String(date).slice(0, 10)}T00:00:00`)

    return isNaN(d.getTime()) ? date : d.toLocaleDateString('en-PH', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const formatTime = time => {
    if (!time) return ''

    const [h, m] = time.split(':').map(Number)

    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }

  const notifications = n.data
    ?.filter(x => x.type !== 'interview')
    .sort((a, b) =>
      new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )

  const section = (title, result, rows, render, empty) => (
    <div className="card resident-section">

      <h3>{title}</h3>

      {result.error
        ? <Err msg={result.error} />
        : !rows
          ? <Empty>Loading…</Empty>
          : rows.length
            ? rows.map(render)
            : <Empty>{empty}</Empty>}

    </div>
  )

  const notificationCard = x => {
    const message = x.message || x.title || ''
    const lower = message.toLowerCase()

    const assigned = lower.includes('schedule assigned')
    const updated = lower.includes('schedule updated')
    const recorded = lower.includes('recorded as given')

    const title = assigned
      ? 'Schedule Assigned'
      : updated
        ? 'Schedule Updated'
        : recorded
          ? 'Vaccination Recorded'
          : x.title || 'Health Notification'

    const details = message.match(
      /^(.*?):\s*(.*?)\s*—\s*(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})(?::\d{2})?\s+at\s+(.+)$/i
    )

    return (
      <article className="resident-notification" key={x.id}>

        <div className={`notification-icon ${recorded ? 'completed' : ''}`}>
          {recorded ? '✓' : updated ? '↻' : '♧'}
        </div>

        <div className="notification-content">

          <h4>{title}</h4>

          {details ? (
            <>
              <strong>{details[1]}</strong>

              <p>{details[2]}</p>

              <div className="notification-details">
                <span>Date: {formatDate(details[3])}</span>
                <span>Time: {formatTime(details[4])}</span>
                <span>Location: {details[5]}</span>
              </div>
            </>
          ) : (
            <p>{message}</p>
          )}

          {x.createdAt && (
            <small>
              Received: {formatDate(x.createdAt)}
            </small>
          )}

        </div>

      </article>
    )
  }

  return (
    <div className="resident-dashboard">

      <h2>Resident Dashboard</h2>

      <p className="resident-subtitle">
        View your health information, appointments,
        and important notifications.
      </p>

      {/* Resident Profile Summary */}

      <div className="card resident-section">

        <h3>{r?.name || user.name}</h3>

        {p.error
          ? <Err msg={p.error} />
          : !p.data
            ? <Empty>Loading profile…</Empty>
            : !r
              ? <Empty>
                  Complete your information in My Profile.
                </Empty>
              : <>
                  <p>{r.residentId} · {r.address}</p>

                  <p>
                    {r.records?.some(m =>
                      String(m.updatedAt).slice(0, 7) ===
                      today().slice(0, 7)
                    )
                      ? 'Medical update submitted this month'
                      : 'Monthly medical update due'}
                  </p>

                  <p>
                    Latest medical update: {
                      r.records?.[0]?.date
                        ? formatDate(r.records[0].date)
                        : 'Not submitted'
                    }
                  </p>
                </>}

      </div>

      {/* Upcoming Appointments */}

      {section(
        'Upcoming Appointments',
        s,
        upcoming,
        x => (
          <div className="resident-notification" key={x.id}>

            <div className="notification-icon">▦</div>

            <div className="notification-content">
              <h4>{x.service}</h4>

              <div className="notification-details">
                <span>Date: {formatDate(x.date)}</span>
                <span>Time: {formatTime(x.time)}</span>
                <span>Location: {x.location}</span>
              </div>

              <span className="resident-status">
                Scheduled
              </span>
            </div>

          </div>
        ),
        'No upcoming appointments.'
      )}

      {/* Vaccination Requests */}

      {section(
        'Vaccination Requests',
        v,
        v.data,
        x => (
          <div className="resident-notification" key={x.id}>

            <div className="notification-icon">+</div>

            <div className="notification-content">
              <h4>{x.vaccine || 'Vaccine request'}</h4>

              <span className="resident-status">
                {x.status}
              </span>
            </div>

          </div>
        ),
        'No vaccination requests.'
      )}

      {/* Interview Notifications */}

      {section(
        'Interview Notifications',
        n,
        n.data?.filter(x => x.type === 'interview'),
        notificationCard,
        'No interview notifications.'
      )}

      {/* Notifications and Reminders */}

      {section(
        'Notifications and Reminders',
        n,
        notifications?.slice(0, 5),
        notificationCard,
        'No notifications.'
      )}

      {notifications?.length > 5 && (
        <p className="notification-footer">
          Showing the 5 latest notifications.
          Visit Notifications in the sidebar to view all.
        </p>
      )}

    </div>
  )
}