import { useFetch } from '../../api'
import { Empty, Err, TYPES } from '../../components/ui'
import {
  ResponsiveContainer, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, LineChart, Line
} from 'recharts'
import '../../styles/analytics.css'

const COLORS = ['#315ba5', '#159a89', '#e8b34e', '#94b9e8']

const CATEGORIES = {
  vaccination: 'Vaccination',
  prenatal: 'Prenatal',
  '4ps': '4Ps checkup',
  checkup: 'Checkup'
}

const Stat = ({ label, value, flag }) => (
  <div className={`analytics-stat ${flag ? 'warning' : ''}`}>
    <span>{label}</span>
    <strong>{value ?? 0}</strong>
  </div>
)

function Graph({ title, items, type = 'bar' }) {
  const data = items.map(([name, value]) => ({
    name, value: Number(value) || 0
  }))

  return (
    <div className={`analytics-chart ${type === 'line' ? 'wide' : ''}`}>
      <h3>{title}</h3>

      {!data.some(d => d.value) ? (
        <Empty>No data yet.</Empty>
      ) : (
        <ResponsiveContainer width="100%" height={270}>
          {type === 'pie' ? (
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name"
                innerRadius={55} outerRadius={85} paddingAngle={2}>
                {data.map((d, i) => (
                  <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          ) : type === 'line' ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="value"
                stroke="#315ba5" strokeWidth={3} name="Records" />
            </LineChart>
          ) : (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" fontSize={11} interval={0} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Total"
                radius={[6, 6, 0, 0]} maxBarSize={55}>
                {data.map((d, i) => (
                  <Cell key={d.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      )}
    </div>
  )
}

// WBS 4.6.1 — Analytics summaries (Julius P. Quijano)
export default function Analytics() {
  const { data: a, error } = useFetch('/analytics')

  if (error) return <Err msg={error} />
  if (!a) return <Empty>Loading...</Empty>

  const { residents: r, schedules: s, vaccineRequests: v } = a

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h2>Health Analytics</h2>
        <p>Barangay health statistics and service monitoring</p>
        <small>{new Date().toLocaleDateString('en-PH', {
          weekday: 'long', month: 'long',
          day: 'numeric', year: 'numeric'
        })}</small>
      </div>

      <div className="analytics-stats">
        <Stat label="Registered residents" value={r.total} />
        <Stat label="4Ps members" value={r.fourPs} />
        <Stat label="Recorded vaccination doses" value={a.vaccinationDoses} />
        <Stat label="Upcoming schedules" value={s.upcoming} />
        <Stat label="Distribution records" value={a.distribution?.records} />
        <Stat label="Distributed units" value={a.distribution?.quantity} />
        <Stat label="Pending vaccine requests" value={v.byStatus.Pending} />
        <Stat label="No medical update this month"
          value={r.withoutUpdateThisMonth} flag />
      </div>

      <h3 className="analytics-section">Health Statistics</h3>

      <div className="analytics-grid">
        <Graph title="Residents by Category" type="pie"
          items={Object.entries(TYPES).map(([k, l]) => [l, r.byType[k] ?? 0])} />

        <Graph title="4Ps Membership" type="pie"
          items={[
            ['4Ps members', r.fourPs],
            ['Non-members', r.nonMembers]
          ]} />

        <Graph title="Schedules by Status"
          items={['Scheduled', 'Completed', 'Cancelled']
            .map(k => [k, s.byStatus[k] ?? 0])} />

        <Graph title="Schedules by Type"
          items={Object.entries(CATEGORIES)
            .map(([k, l]) => [l, s.byCategory[k] ?? 0])} />

        <Graph title="Vaccine Requests" type="pie"
          items={['Pending', 'Approved', 'Completed']
            .map(k => [k, v.byStatus[k] ?? 0])} />

        <Graph title="Monthly Medical Records" type="line"
          items={a.recordsPerMonth.map(m => [m.month, m.count])} />
      </div>
    </div>
  )
}
