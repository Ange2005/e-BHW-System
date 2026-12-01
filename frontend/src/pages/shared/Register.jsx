import { useState } from 'react'
import { api, setToken } from '../../api'
import { Err, Field, YesNo, bind } from '../../components/ui'

// WBS 3.1.1 — Registration (Azhlie D. Ramos)
export default function Register({ onLogin, onBack }) {
  const [step, setStep] = useState(1)
  const [acct, setAcct] = useState({ name: '', email: '', password: '', contact: '' })
  const [p, setP] = useState({ address: '', pregnant: 'no', dueDate: '', birthdate: '', hasChildren: 'no', is4Ps: 'no' })
  const [children, setChildren] = useState([{ name: '', birthdate: '' }])
  const [error, setError] = useState('')
  const setA = bind(acct, setAcct)
  const setPf = bind(p, setP)
  const setChild = (i, k) => (e) => setChildren(children.map((c, j) => (j === i ? { ...c, [k]: e.target.value } : c)))

  const next = (e) => { e.preventDefault(); setError(''); setStep(2) }
  const submit = async (e) => {
    e.preventDefault()
    try {
      const profile = { address: p.address, pregnant: p.pregnant === 'yes', dueDate: p.dueDate, birthdate: p.birthdate, is4Ps: p.is4Ps === 'yes', children: p.hasChildren === 'yes' ? children : [] }
      const res = await api('/auth/register', { method: 'POST', body: { ...acct, profile } })
      setToken(res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
      if (/email/i.test(err.message)) setStep(1) // e.g. email already used
    }
  }

  return (
    <>
      <h2>Create resident account</h2>
      <p className="muted">Step {step} of 2 — {step === 1 ? 'Account' : 'Personal information'}</p>
      {step === 1 ? (
        <form onSubmit={next}>
          <Field label="Full name"><input required value={acct.name} onChange={setA('name')} /></Field>
          <Field label="Email"><input type="email" required value={acct.email} onChange={setA('email')} /></Field>
          <Field label="Password"><input type="password" required minLength={6} value={acct.password} onChange={setA('password')} /></Field>
          <Field label="Contact number"><input value={acct.contact} onChange={setA('contact')} /></Field>
          <Err msg={error} />
          <button className="btn">Next</button>
          <button type="button" className="btn ghost" onClick={onBack}>I already have an account</button>
        </form>
      ) : (
        <form onSubmit={submit}>
          <Field label="Sitio / Purok"><input required placeholder="e.g. Sitio Mabini" value={p.address} onChange={setPf('address')} /></Field>

          <YesNo label="Are you pregnant?" value={p.pregnant} onChange={(v) => setP({ ...p, pregnant: v })} />
          {p.pregnant === 'yes'
            ? <Field label="Expected due date"><input type="date" required value={p.dueDate} onChange={setPf('dueDate')} /></Field>
            : <Field label="Your birthdate"><input type="date" required value={p.birthdate} onChange={setPf('birthdate')} /></Field>}

          <YesNo label="Do you have children?" value={p.hasChildren} onChange={(v) => setP({ ...p, hasChildren: v })} />
          {p.hasChildren === 'yes' && (
            <>
              {children.map((c, i) => (
                <div className="child-row" key={i}>
                  <Field label={`Child ${i + 1} name`}><input required value={c.name} onChange={setChild(i, 'name')} /></Field>
                  <Field label="Birthdate"><input type="date" required value={c.birthdate} onChange={setChild(i, 'birthdate')} /></Field>
                  {children.length > 1 && <button type="button" className="btn danger sm" onClick={() => setChildren(children.filter((_, j) => j !== i))} aria-label={`Remove child ${i + 1}`}>Remove</button>}
                </div>
              ))}
              <button type="button" className="btn ghost sm" onClick={() => setChildren([...children, { name: '', birthdate: '' }])}>+ Add another child</button>
            </>
          )}

          <YesNo label="Are you a member of 4Ps (Pantawid Pamilyang Pilipino Program)?" value={p.is4Ps} onChange={(v) => setP({ ...p, is4Ps: v })} />
          <Err msg={error} />
          <button className="btn">Create account</button>
          <button type="button" className="btn ghost" onClick={() => { setError(''); setStep(1) }}>Back</button>
        </form>
      )}
    </>
  )
}
