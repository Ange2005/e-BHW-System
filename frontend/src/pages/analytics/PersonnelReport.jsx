import { useState } from 'react'
import { qs, useFetch } from '../../api'
import { Empty, Err, PARENT_TYPES, TYPES, bind, d10 } from '../../components/ui'
import '../../styles/reports.css'

export default function PersonnelReport() {
 const {data,error}=useFetch('/reports/personnel')
 return <><h2>Personnel Report</h2><Err msg={error}/><div className="card scroll"><b>Total: {data?.length ?? 0}</b><button className="btn no-print" onClick={()=>window.print()}>Print</button>{!data?.length ? <Empty>No records available.</Empty> : <table><thead><tr>{['Name','Role','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{data.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.role}</td><td>{u.active?'Active':'Inactive'}</td></tr>)}</tbody></table>}</div></>
}
