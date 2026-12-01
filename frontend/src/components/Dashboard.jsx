import NurseDashboard from '../pages/nurse/NurseDashboard'
import ResidentDashboard from '../pages/resident/ResidentDashboard'

export default function Dashboard({ user }) {
  return user.role === 'resident'
    ? <ResidentDashboard user={user} />
    : <NurseDashboard />
}