// WBS 3.1.1 — Shared authentication and role authorization — Assigned: Azhlie D. Ramos

const jwt = require('jsonwebtoken')
const { User } = require('../models')
const { HttpError, asyncHandler } = require('./errors')

const allowedRoles = ['nurse', 'bhw', 'resident']

const signToken = user =>
    jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    })

// Requires "Authorization: Bearer <token>"
const protect = asyncHandler(async(req, res, next) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '')

    if (!token)
        throw new HttpError(401, 'Not logged in')

    let payload

    try {
        payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        throw new HttpError(401, 'Invalid or expired token')
    }

    req.user = await User.findByPk(payload.id)

    if (!req.user || !req.user.active)
        throw new HttpError(401, 'User no longer exists')

    if (!allowedRoles.includes(req.user.role))
        throw new HttpError(403, 'Account role is not supported')

    next()
})

const restrictTo = (...roles) => (req, res, next) =>
    roles.includes(req.user.role) ?
    next() :
    next(new HttpError(403, 'Not allowed'))

module.exports = { signToken, protect, restrictTo }