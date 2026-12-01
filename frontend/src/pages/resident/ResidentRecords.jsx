import { useState } from 'react'
import { useFetch } from '../../api'
import { Records } from '../shared/Residents'
import { Empty, Err, Field } from '../../components/ui'

// WBS 3.2.1–3.2.2 — Azhlie D. Ramos: own medical records and monthly updates.
export default function ResidentRecords({ user }) {
  const { data, error, reload } = useFetch('/residents')
  const [selected, setSelected] = useState('self')
  const resident = data?.[0]
  const child = resident?.children?.find(c => String(c.id) === selected)
  return <><h2>Medical Records Management</h2><Err msg={error}/>{!resident ? <Empty>{data ? 'Complete My Profile first.' : 'Loading…'}</Empty> : <>
    <div className="card"><Field label="Health records for"><select value={selected} onChange={e=>setSelected(e.target.value)}><option value="self">{resident.name} (My records)</option>{resident.children?.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field></div>
    <Records key={child?.id ?? 'self'} resident={resident} child={child} residentMode onChange={reload} user={user}/>
  </>}</>
}
