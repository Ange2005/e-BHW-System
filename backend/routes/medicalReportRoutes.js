const router = require('express').Router()
const { protect, restrictTo } = require('../utils/auth')
const { list } = require('../controllers/medicalReportController')
router.get('/', protect, restrictTo('bhw','nurse'), list)
module.exports = router
