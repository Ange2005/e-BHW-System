// WBS 2.3.1 / 2.3.2 — Interview routes — Assigned: Antonio Juan Tena
const router = require('express').Router()
const c = require('../controllers/interviewController')
const { protect, restrictTo } = require('../utils/auth')

router.use(protect, restrictTo('bhw', 'nurse'))
router.route('/').get(c.history).post(c.select)

module.exports = router