
import { useState, useEffect } from 'react'
import { api, setToken } from '../../api'
import '../../styles/auth.css'
import Register from './Register'
import { Err, Field, Sun, bind } from '../../components/ui'

const ROLES = {
  resident: 'Resident',
  bhw: 'BHW',
  nurse: 'Nurse',

}

const SERVICES = [
  {
    icon: '🛡️',
    title: 'Children’s Vaccination',
    description: 'Access and monitor children’s vaccination schedules and immunization records.'
  },
  {
    icon: '🤰',
    title: 'Prenatal Care',
    description: 'Monitor prenatal checkup schedules and support maternal health throughout pregnancy.'
  },
  {
    icon: '🩺',
    title: '4Ps Health Checkups',
    description: 'Facilitate regular health checkups and appointment monitoring for 4Ps beneficiaries.'
  },
  {
    icon: '💊',
    title: 'Medicine Services',
    description: 'Support efficient medicine inventory management and accurate distribution records.'
  }
]

// WBS 3.1.1 — Shared login (Azhlie D. Ramos / all roles)
export default function Login({ onLogin }) {
  const [role, setRole] = useState('resident')
  const [mode, setMode] = useState('home')
  const [section, setSection] = useState('home')
  const [f, setF] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = bind(f, setF)

  const navigate = page => {
    setError('')

    if (['login', 'register'].includes(page)) {
      setMode(page)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setMode('home')
      setSection(page)

      if (mode === 'home') {
        document.getElementById(page)?.scrollIntoView({
          behavior: 'smooth'
        })
      }
    }
  }

  useEffect(() => {
    if (mode === 'home') {
      document.getElementById(section)?.scrollIntoView({
        behavior: 'smooth'
      })
    }
  }, [mode, section])

  const submit = async e => {
    e.preventDefault()
    if (busy) return

    setBusy(true)
    setError('')

    try {
      const res = await api('/auth/login', {
        method: 'POST',
        body: f
      })

      if (res.user.role !== role) {
        setError(
          `This is a ${ROLES[res.user.role]} account. Choose "${ROLES[res.user.role]}" to log in.`
        )
        return
      }

      setToken(res.token)
      onLogin(res.user)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ebhw-website">

      {/* NAVIGATION BAR */}

      <header className="website-header">
        <button
          type="button"
          className="website-brand"
          onClick={() => navigate('home')}
        >
          <Sun size={42} />

          <div>
            <h2>e-BHW</h2>
            <p>Barangay Luya Health Office</p>
          </div>
        </button>

        <nav className="website-nav">
          <button onClick={() => navigate('home')}>
            Home
          </button>

          <button onClick={() => navigate('about')}>
            About
          </button>

          <button onClick={() => navigate('services')}>
            Services
          </button>

          <button className="website-btn"
            onClick={() => navigate('login')}>
            Log in
          </button>
        </nav>
      </header>

      <main className="website-main">

        {mode === 'home' && (
          <>

            {/* HOME SECTION */}

            <section id="home" className="website-hero">
              <div className="hero-content">
                <span className="hero-label">
                  BARANGAY HEALTH SERVICES
                </span>

                <h1>
                  Your Health, Our Priority.
                </h1>

                <p>
                  Your trusted digital gateway, a digital solution that simplifies health management and improves access to essential community health services.
                </p>

                <div className="hero-buttons">
                  <button className="website-btn"
                    onClick={() => navigate('login')}>
                    Access Health Portal
                  </button>

                  <button className="website-outline"
                    onClick={() => navigate('about')}>
                    Learn More
                  </button>
                </div>
              </div>

              <div className="hero-image">
                <img
                  src="/health-center.jpg"
                  alt="Community healthcare services"
                />
              </div>
            </section>

            {/* ABOUT SECTION */}

            <section id="about" className="website-about">

              <span className="section-label">
                GET TO KNOW US
              </span>

              <h2>About e-BHW</h2>

              <p>
                e-BHW is a web-based health management
                system developed for Barangay Luya, Calatagan, Batangas,
                to modernize and simplify 
                the management of community healthcare information.
              </p>

              <p>
                It brings essential barangay health services
                into one digital platform,
                making healthcare information
                more accessible, organized, and easier to manage.
              </p>

              <div className="about-grid">
                <article className="about-card">
                  <h3>Our Mission</h3>
                  <p>
                  To improve barangay healthcare management 
                  by providing accessible, accurate, and organized 
                  digital health information and services.
                  </p>
                </article>

                <article className="about-card">
                  <h3>Our Vision</h3>
                  <p>
                  To envision a healthier, more connected, 
                  and digitally empowered community 
                  where essential health services 
                  are accessible to every resident.
                  </p>
                </article>

                <article className="about-card">
                  <h3>Our Purpose</h3>
                  <p>
                  To simplify health record management, 
                  reduce manual paperwork, and 
                  improve access to essential 
                  barangay health services 
                  through an efficient and 
                  centralized digital platform.
                  </p>
                </article>
              </div>

            </section>

            {/* SERVICES SECTION */}

            <section id="services" className="website-services">

              <span className="section-label">
                WHAT WE OFFER
              </span>

              <h2>Our Health Services</h2>

              <p className="section-description">
                Providing accessible, reliable, and organized
                healthcare services for a healthier community.
              </p>

              <div className="services-grid">
                {SERVICES.map(s => (
                  <article className="service-card" key={s.title}>
                    <div className="service-icon">
                      {s.icon}
                    </div>

                    <h3>{s.title}</h3>
                    <p>{s.description}</p>
                  </article>
                ))}
              </div>

            </section>

          </>
        )}

        {/* LOGIN AND REGISTRATION */}

        {['login', 'register'].includes(mode) && (
          <section className="website-auth">
            <div className="auth card">

              {mode === 'register' ? (
                <Register
                  onLogin={onLogin}
                  onBack={() => navigate('login')}
                />
              ) : (
                <>
                  <div className="auth-heading">
                    <Sun size={45} />
                    <h2>Welcome Back!</h2>
                    <p>Sign in to your e-BHW account.</p>
                  </div>

                  <div className="roles"
                    role="tablist" aria-label="Log in as">

                    {Object.entries(ROLES).map(([k, label]) => (
                      <button
                        type="button"
                        role="tab"
                        key={k}
                        aria-selected={role === k}
                        className={role === k ? 'active' : ''}
                        onClick={() => {
                          setRole(k)
                          setError('')
                        }}>
                        {label}
                      </button>
                    ))}

                  </div>

                  <h3>Log in as {ROLES[role]}</h3>

                  <form onSubmit={submit}>
                    <Field label="Email">
                      <input
                        type="email"
                        placeholder="Enter your email"
                        autoComplete="email"
                        required
                        value={f.email}
                        onChange={set('email')}
                      />
                    </Field>

                    <Field label="Password">
                      <input
                        type="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        required
                        value={f.password}
                        onChange={set('password')}
                      />
                    </Field>

                    <Err msg={error} />

                    <button className="btn" disabled={busy}>
                      {busy ? 'Logging in...' : 'Log in'}
                    </button>

                    {role === 'resident' && (
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => navigate('register')}>
                        New resident? Create an account
                      </button>
                    )}
                  </form>
                </>
              )}

            </div>
          </section>
        )}

      </main>

      {/* FOOTER */}

      <footer className="website-footer">
        <strong>e-BHW | Barangay Luya Health Office</strong>
        <p>Calatagan, Batangas, Philippines</p>
        <small>
          © {new Date().getFullYear()} e-BHW. All rights reserved.
        </small>
      </footer>

    </div>
  )
}
