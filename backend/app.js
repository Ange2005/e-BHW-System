require('dotenv').config({ path: require('path').join(__dirname, '.env') }) // works no matter which folder you start from
const express = require('express')
const cors = require('cors')
const { connectDB } = require('./config/db')
const { notFound, errorHandler } = require('./utils/errors')

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET. Copy .env.example to .env (inside the backend folder) and set it.')
  process.exit(1)
}

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true }))
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/residents', require('./routes/residentRoutes'))
app.use('/api/schedules', require('./routes/scheduleRoutes'))
app.use('/api/interviews', require('./routes/interviewRoutes'))
app.use('/api/vaccine-requests', require('./routes/vaccineRoutes'))
app.use('/api/vaccinations', require('./routes/vaccinationRoutes'))
app.use('/api/notifications', require('./routes/notificationRoutes'))
app.use('/api/analytics', require('./routes/analyticsRoutes'))


app.use('/api/medicine', require('./routes/medicineRoutes'))
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
connectDB()
  .then(() => app.listen(PORT, () => console.log(`BHW API running on port ${PORT}`)))
  .catch((err) => { console.error('Database connection failed:', err.message, '\nIs MySQL running (XAMPP)? Check DB_HOST / DB_USER / DB_PASS in backend/.env'); process.exit(1) })
