class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.name === 'SequelizeValidationError') return res.status(400).json({ message: err.errors.map((e) => e.message).join(', ') })
  if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: `Already exists: ${err.errors.map((e) => e.path).join(', ')}` })
  if (err.name === 'SequelizeForeignKeyConstraintError') return res.status(400).json({ message: 'Related record not found (check the selected resident)' })
  if (!err.status) console.error(err)
  const dev = process.env.NODE_ENV !== 'production'
  res.status(err.status || 500).json({ message: err.status ? err.message : dev ? `Server error: ${err.message}` : 'Server error' })
}
module.exports = { HttpError, asyncHandler, notFound, errorHandler }
