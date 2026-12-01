export const Field = ({ label, children, className = '' }) => (
  <label className={`field ${className}`}><span>{label}</span>{children}</label>
)
export const Flag = ({ r }) => (r?.is4Ps ? <span className="badge flag">4Ps</span> : null)
export const Err = ({ msg }) => (msg ? <p className="err" role="alert">{msg}</p> : null)
export const Empty = ({ children }) => <p className="empty">{children}</p>

export const PARENT_TYPES = { adult: 'Adult', pregnant: 'Pregnant woman' } // children are listed under their parent
export const TYPES = { child: 'Child', pregnant: 'Pregnant woman', adult: 'Adult' }
export const d10 = (v) => (v || '').slice(0, 10)
export const today = () => new Date().toLocaleDateString('en-CA')
export const bind = (state, setState) => (k) => (e) => setState({ ...state, [k]: e.target.value })

// ---- barangay look: logo, icons, avatar ----
export const Sun = ({ size = 36 }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
    <circle cx="24" cy="24" r="8" fill="#fcd116" />
    {Array.from({ length: 8 }, (_, i) => (
      <line key={i} x1="24" y1="5" x2="24" y2="12" stroke="#fcd116" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45} 24 24)`} />
    ))}
  </svg>
)
const PATHS = {
  residents: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20c0-3.3 3.6-5.5 8-5.5s8 2.2 8 5.5',
  schedules: 'M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
  interview: 'M4 5h16v10H9l-5 4V5Z',
  vaccine: 'm14 4 6 6m-4-4L8 14l-1 4 4-1 8-8M4 20l3-3',
  analytics: 'M5 20V10m7 10V4m7 16v-7',
  reports: 'M7 3h8l4 4v14H7V3Zm8 0v4h4M10 12h6m-6 4h6',
  notifications: 'M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2Zm4 4a2 2 0 0 0 4 0',
  logout: 'M10 4H5v16h5m4-4 4-4-4-4m4 4H9',
}
export const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>
)
export const Avatar = ({ name = '?', tone = '' }) => (
  <span className={`avatar ${tone}`} aria-hidden="true">{name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
)

// Yes / No toggle (same look as the role tabs)
export const YesNo = ({ label, value, onChange }) => (
  <div className="field">
    <span>{label}</span>
    <div className="roles" role="group" aria-label={label}>
      {['yes', 'no'].map((v) => (
        <button type="button" key={v} className={value === v ? 'active' : ''} aria-pressed={value === v} onClick={() => onChange(v)}>{v === 'yes' ? 'Yes' : 'No'}</button>
      ))}
    </div>
  </div>
)
