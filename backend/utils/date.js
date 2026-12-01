const pad = (n) => String(n).padStart(2, '0')
// "YYYY-MM" in the server's local time (set TZ=Asia/Manila when deploying)
const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
module.exports = { monthKey }
// Move a "YYYY-MM" key by n months (n = -1 → previous month)
const shiftMonth = (key, n) => { const [y, m] = key.split('-').map(Number); return monthKey(new Date(y, m - 1 + n, 1)) }
module.exports.shiftMonth = shiftMonth

// ---- vaccination schedule helpers (dates are "YYYY-MM-DD" strings) ----
const todayStr = () => new Date().toLocaleDateString('en-CA')
// iso + n months; Jan 31 + 1 month → Feb 28/29 (never spills into March)
const addMonths = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number)
  const lastDay = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, lastDay))).toISOString().slice(0, 10)
}
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5)
const ageInMonths = (birth, today) => {
  const [by, bm, bd] = birth.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  return Math.max(0, (ty - by) * 12 + (tm - bm) - (td < bd ? 1 : 0))
}
Object.assign(module.exports, { todayStr, addMonths, daysBetween, ageInMonths })
