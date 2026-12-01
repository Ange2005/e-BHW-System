import { useFetch } from '../../api'
import { Err, Empty, today } from '../../components/ui'

// ==================================================
// WBS 3.4.1 — Resident Dashboard
// Assigned to: Azhlie D. Ramos
// ==================================================

export default function ResidentDashboard({ user }) {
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