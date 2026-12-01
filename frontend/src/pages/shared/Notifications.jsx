import { useState } from 'react'
import { api, useFetch } from '../../api'
import { Empty, Err } from '../../components/ui'

// WBS 3.3.1 / 3.3.2 / 3.3.4 — Notification display (Azhlie D. Ramos; timed reminders not verified)
export default function Notifications() {
  const { data, error, reload } = useFetch('/notifications')
  const [actionError, setActionError] = useState('')
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)

  const notifications = data || []
  const unread = notifications.filter(n => !n.read)

  const filtered = filter === 'unread'
    ? unread
    : notifications

  const read = async n => {
    if (n.read || busy) return

    try {
      setActionError('')
      await api(`/notifications/${n._id}/read`, {
        method: 'PATCH'
      })
      reload()
    } catch (e) {
      setActionError(e.message)
    }
  }

  const readAll = async () => {
    setBusy(true)
    setActionError('')

    try {
      for (const n of unread) {
        await api(`/notifications/${n._id}/read`, {
          method: 'PATCH'
        })
      }
    } catch (e) {
      setActionError(e.message)
    } finally {
      reload()
      setBusy(false)
    }
  }

  const getTitle = n => {
    const message = (n.message || '').toLowerCase()

    if (message.includes('schedule assigned'))
      return 'New Appointment Schedule'

    if (message.includes('schedule updated'))
      return 'Appointment Schedule Updated'

    if (message.includes('recorded as given'))
      return 'Vaccination Record Updated'

    if (n.type === 'interview')
      return 'Interview Notification'

    return n.title || 'Health Notification'
  }

  const formatDate = date =>
    new Date(date).toLocaleString('en-PH', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })

  return (
    <div className="notification-page">

      <div className="notification-heading">
        <h2>Notifications</h2>
        <p>
          Stay updated with your health appointments,
          announcements, and reminders.
        </p>
      </div>

      <Err msg={error || actionError} />

      <div className="notification-toolbar">

        <div className="notification-tabs">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}>
            All Notifications
          </button>

          <button
            className={filter === 'unread' ? 'active' : ''}
            onClick={() => setFilter('unread')}>
            Unread ({unread.length})
          </button>
        </div>

        <button
          className="mark-read"
          onClick={readAll}
          disabled={!unread.length || busy}>
          {busy ? 'Updating...' : 'Mark all as read'}
        </button>

      </div>

      <div className="notification-list">

        {!data ? (
          <Empty>Loading notifications...</Empty>
        ) : !filtered.length ? (
          <Empty>
            {filter === 'unread'
              ? 'No unread notifications.'
              : 'No notifications yet.'}
          </Empty>
        ) : (
          filtered.map(n => (
            <button
              type="button"
              key={n._id}
              className={`notification-item ${
                !n.read ? 'notification-unread' : ''
              }`}
              onClick={() => read(n)}>

              <div className="notification-icon">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>
                  <path d="M10 21h4"/>
                </svg>
              </div>

              <div className="notification-content">
                <h3>{getTitle(n)}</h3>
                <p>{n.message || n.title}</p>
                <small>{formatDate(n.createdAt)}</small>
              </div>

              {!n.read && (
                <span className="notification-dot"
                  aria-label="Unread"/>
              )}

            </button>
          ))
        )}

      </div>
    </div>
  )
}