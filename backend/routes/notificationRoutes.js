// WBS 3.3.1 / 3.3.2 / 3.3.4 — Notification routes — Assigned: Azhlie D. Ramos
const router = require('express').Router()
const c = require('../controllers/notificationController')
const { protect } = require('../utils/auth')

router.use(protect)
router.get('/', c.mine)
router.patch('/:id/read', c.markRead)

module.exports = router;