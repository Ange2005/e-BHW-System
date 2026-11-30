import { useState } from 'react'
import { api, qs, useFetch } from '../api'
import { Field, Err, Empty } from './ui'
// WBS 2.5.1 / 2.5.2 — Antonio Juan Tena — request submission, search and status management
export default function VaccineRequests({user}) {
 const staff=user.role!=='resident', [f,F]=useState({residentRef:'',vaccine:'',preferredDate:'',remarks:''}), [filters,Q]=useState({q:'',status:''}), [msg,M]=useState(''), [error,E]=useState(''), [busy,B]=useState(false)
 const {data,reload,error:loadError}=useFetch('/vaccine-requests'+qs(filters)), residents=useFetch('/residents')
 const set=k=>e=>F({...f,[k]:e.target.value})
 const run=async(path,method,body)=>{B(true);E('');M('');try{await api(path,{method,body});M('Saved successfully');reload();return true}catch(e){E(e.message);return false}finally{B(false)}}
 return <><h2>Vaccine Schedule Requests</h2><Err msg={error||loadError||residents.error}/><p role="status">{msg}</p><form className="card" onSubmit={async e=>{e.preventDefault();if(await run('/vaccine-requests','POST',f))F({residentRef:'',vaccine:'',preferredDate:'',remarks:''})}}><h3>Submit request</h3><div className="grid"><Field label="Resident"><select required value={f.residentRef} onChange={set('residentRef')}><option value="">Select resident</option>{residents.data?.map(r=><option key={r._id ?? r.id} value={r._id ?? r.id}>{r.name}</option>)}</select></Field><Field label="Vaccine"><input required value={f.vaccine} onChange={set('vaccine')}/></Field><Field label="Preferred date"><input required type="date" value={f.preferredDate} onChange={set('preferredDate')}/></Field><Field label="Remarks"><input value={f.remarks} onChange={set('remarks')}/></Field></div><button className="btn" disabled={busy}>Submit request</button></form></>
}
