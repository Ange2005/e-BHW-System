// WBS 3.1.1 / 4.5.1 — Shared authentication and personnel routes — Assigned: Azhlie D. Ramos, Julius P. Quijano

const router = require('express').Router()
const c = require('../controllers/authController')
const { protect } = require('../utils/auth')

router.post('/register', c.register)
router.post('/login', c.login)
router.get('/me', protect, c.me)

module.exports = router