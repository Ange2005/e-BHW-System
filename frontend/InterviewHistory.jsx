import { useState } from 'react'
import { api, useFetch } from '../api'
import { Empty, Err, Field, Flag, today } from './ui'
import '../styles/interviewee.css'

const monthLabel = (k) => new Date(`${k}-01T00:00`).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })

export default function InterviewHistory({history}) { return (
      <div className="card">
        <h3>History</h3>
        {!history ? <Empty>Loading…</Empty> : history.length === 0 ? <Empty>No interviewees yet.</Empty> : (
          <ul className="list">
            {history.map((h) => <li key={h._id}><span>{monthLabel(h.month)}</span><span><b>{h.resident?.name}</b> <Flag r={h.resident} /></span></li>)}
          </ul>
        )}
      </div>
 ) }
