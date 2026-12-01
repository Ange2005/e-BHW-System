
import { useEffect, useState } from 'react'
import { api, getToken, setToken } from './api'
import Medicine from './pages/nurse/Medicine'
import Dashboard from './components/Dashboard'
import Login from './pages/shared/Login'
import Residents from './pages/shared/Residents'
import MyProfile from './pages/resident/MyProfile'
import ResidentRecords from './pages/resident/ResidentRecords'
import Schedules from './pages/shared/Schedules'
import Interviewee from './pages/bhw/Interviewee'
import VaccineSchedule from './pages/shared/VaccineSchedule'
import VaccineRequests from './pages/shared/VaccineRequests'
import Notifications from './pages/shared/Notifications'
import Analytics from './pages/analytics/Analytics'
import Reports from './pages/analytics/Reports'
import { Avatar, Icon, Sun } from './components/ui'

// Role-based navigation. WBS 1.1–1.6 — Angelyn D. Bagunas (Nurse Module).
// Staff manage every resident; a resident only ever sees their own profile.
const ResidentsTab = (props) =>
  props.user.role === 'resident'
    ? <MyProfile {...props} />
    : <Residents {...props} />

// WBS 2.2.1–2.2.2 — Antonio Juan Tena: keep appointment and dose monitoring in one menu.
function BhwSchedules(props) {
  const [view, setView] = useState('appointments')

  return (
    <>
      <div className="roles" role="group" aria-label="Health schedules view">
        <button
          className={view === 'appointments' ? 'active' : ''}
          onClick={() => setView('appointments')}
        >
          Health appointments
        </button>

        <button
          className={view === 'doses' ? 'active' : ''}
          onClick={() => setView('doses')}
        >
          Vaccination monitoring
        </button>
      </div>

      {view === 'appointments'
        ? <Schedules {...props} />
        : <VaccineSchedule {...props} />}
    </>
  )
}

const TABS = [
  // WBS 1.1.1 — Angelyn D. Bagunas; 3.4.1 — Azhlie D. Ramos
  {
    id: 'dashboard',
    icon: 'analytics',
    label: u => u.role === 'nurse' ? 'Nurse Dashboard' : 'Resident Dashboard',
    View: Dashboard,
    roles: ['nurse', 'resident']
  },

  // WBS 1.2.1 / 1.2.2 / 1.3.1 / 1.3.2 / 1.4.1 / 1.4.2 — Angelyn D. Bagunas
  ...[
    ['vaccination', 'Children’s Vaccination Schedules'],
    ['prenatal', 'Prenatal Checkup Schedules'],
    ['4ps', '4Ps Beneficiaries’ Checkup Schedules']
  ].map(([category, label]) => ({
    id: category,
    icon: 'schedules',
    label: () => label,
    View: props => <Schedules {...props} category={category} />,
    roles: ['nurse']
  })),

  // WBS 1.5.1 / 1.5.2 — Angelyn D. Bagunas
  {
    id: 'inventory',
    icon: 'reports',
    label: () => 'Medicine Inventory',
    View: () => <Medicine />,
    roles: ['nurse']
  },

  // WBS 1.6.1 / 1.6.2 — Angelyn D. Bagunas
  {
    id: 'administration',
    icon: 'reports',
    label: () => 'Medicine Administration Records',
    View: () => <Medicine mode="administrations" />,
    roles: ['nurse']
  },

  // WBS 2.1.1–2.1.2 — Antonio Juan Tena
  {
    id: 'bhwRecords',
    icon: 'residents',
    label: () => 'Medical Records Management',
    View: Residents,
    roles: ['bhw']
  },

  // WBS 2.2.1–2.2.2 — Antonio Juan Tena
  {
    id: 'bhwSchedules',
    icon: 'schedules',
    label: () => 'Health Schedules',
    View: BhwSchedules,
    roles: ['bhw']
  },

  // WBS 2.3.1–2.3.2 — Antonio Juan Tena
  {
    id: 'bhwInterview',
    icon: 'interview',
    label: () => 'Monthly Interviewee Selection',
    View: Interviewee,
    roles: ['bhw']
  },

  // WBS 2.4.1–2.4.2 — Antonio Juan Tena
  {
    id: 'bhwMembership',
    icon: 'residents',
    label: () => '4Ps Membership Identification',
    View: props => <Residents {...props} membershipOnly />,
    roles: ['bhw']
  },

  // WBS 2.5.1–2.5.2 — Antonio Juan Tena
  {
    id: 'bhwRequests',
    icon: 'vaccine',
    label: () => 'Vaccine Schedule Requests',
    View: VaccineRequests,
    roles: ['bhw']
  },

  // WBS 3.2.1–3.2.2 — Azhlie D. Ramos
  {
    id: 'medicalRecords',
    icon: 'reports',
    label: () => 'Medical Records Management',
    View: ResidentRecords,
    roles: ['resident']
  },

  {
    id: 'residents',
    icon: 'residents',
    label: u => u.role === 'resident' ? 'My Profile' : 'Residents',
    View: ResidentsTab
  },

  {
    id: 'schedules',
    icon: 'schedules',
    label: u => u.role === 'resident'
      ? 'Checkup and Vaccination Schedules'
      : 'Schedules',
    View: Schedules
  },

  {
    id: 'interview',
    icon: 'interview',
    label: () => 'Interviewee',
    View: Interviewee,
    roles: ['bhw', 'nurse']
  },

  {
    id: 'vaccine',
    icon: 'vaccine',
    label: () => 'Vaccination schedule',
    View: VaccineSchedule
  },

  // WBS 2.5.1 / 2.5.2 — Antonio Juan Tena
  {
    id: 'vaccineRequests',
    icon: 'vaccine',
    label: u => u.role === 'resident'
      ? 'Vaccine Request Status'
      : 'Vaccine requests',
    View: VaccineRequests
  },

  {
    id: 'analytics',
    icon: 'analytics',
    label: () => 'Analytics',
    View: Analytics,
    roles: ['bhw', 'nurse']
  },

  {
    id: 'reports',
    icon: 'reports',
    label: () => 'Reports',
    View: Reports,
    roles: ['bhw', 'nurse']
  },

  {
    id: 'notifications',
    icon: 'notifications',
    label: () => 'Notifications',
    View: Notifications
  }
]

export default function App() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!getToken())
  const [tab, setTab] = useState('dashboard')

  useEffect(() => {
    if (!getToken()) return

    api('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setReady(true))
  }, [])

  const logout = () => {
    setToken(null)
    setUser(null)
    setTab('dashboard')
  }

  if (!ready) return <p className="empty">Loading…</p>
  if (!user) return <Login onLogin={setUser} />

  // WBS 1.1–1.6 — Angelyn D. Bagunas: Nurse navigation only.
  // WBS 4.1–4.6 — Julius P. Quijano: authorized reports and analytics remain available.
  const nurseTabs = [
    'dashboard', 'vaccination', 'prenatal', '4ps',
    'inventory', 'administration', 'analytics', 'reports'
  ]

  const bhwTabs = [
    'bhwRecords', 'bhwSchedules', 'bhwInterview',
    'bhwMembership', 'bhwRequests', 'analytics', 'reports'
  ]

  // WBS 3.1–3.4 — Azhlie D. Ramos: explicit resident navigation.
  const residentTabs = [
    'dashboard', 'residents', 'medicalRecords',
    'schedules', 'vaccineRequests', 'notifications'
  ]

  const allowedTabs =
    user.role === 'nurse' ? nurseTabs :
    user.role === 'bhw' ? bhwTabs :
    user.role === 'resident' ? residentTabs : []

  const tabs = TABS.filter(t =>
    allowedTabs.includes(t.id) &&
    (!t.roles || t.roles.includes(user.role))
  ).sort((a, b) =>
    allowedTabs.indexOf(a.id) - allowedTabs.indexOf(b.id)
  )

  const active = tabs.find(t => t.id === tab) || tabs[0]

  if (!active) {
    return (
      <div className="empty">
        <p>Account role is not supported.</p>
        <button onClick={logout}>Log out</button>
      </div>
    )
  }

  const Current = active.View

  return (
    <div className="app">
      <nav className="side">
        <div
          className="brand"
          role={user.role === 'resident' ? 'button' : undefined}
          tabIndex={user.role === 'resident' ? 0 : undefined}
          onKeyDown={e => {
            if (user.role === 'resident' && ['Enter', ' '].includes(e.key)) {
              e.preventDefault()
              setTab('dashboard')
            }
          }}
          onClick={user.role === 'resident'
            ? () => setTab('dashboard')
            : undefined}
        >
          <Sun />
          <div>
            <h1>e-BHW</h1>
            <small>Barangay Health Office</small>
          </div>
        </div>

        <div className="me">
          <Avatar name={user.name} />
          <div>
            <b>{user.name}</b>
            <small>{user.role}</small>
          </div>
        </div>

        <div className="side-menu">
          {tabs.map(t => (
            <button
              key={t.id}
              aria-current={active.id === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
            >
              <Icon name={t.icon} />
              <span>{t.label(user)}</span>
            </button>
          ))}
        </div>

        <button className="logout" onClick={logout}>
          <Icon name="logout" />
          <span>Log out</span>
        </button>
      </nav>

      <main>
        <Current key={active.id} user={user} />
      </main>
    </div>
  )
}
