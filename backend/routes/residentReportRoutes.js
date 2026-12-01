const router = require('express').Router()
const { protect, restrictTo } = require('../utils/auth')
const { list } = require('../controllers/residentReportController')
router.get('/', protect, restrictTo('bhw','nurse'), list)
module.exports = router
