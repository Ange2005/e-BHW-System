// WBS 4.6.1 — Analytics routes — Assigned: Julius P. Quijano
const router = require('express').Router()
const c = require('../controllers/analyticsController')
const { protect, restrictTo } = require('../utils/auth')

router.get('/', protect, restrictTo('bhw', 'nurse'), c.summary)

module.exports = router