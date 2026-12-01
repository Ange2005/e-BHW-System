// WBS 1.2.1–1.4.2 / 2.2.1–2.2.2 / 3.3.3
// Shared schedule routes
// Assigned: Angelyn D. Bagunas, Antonio Juan Tena, Azhlie D. Ramos

const router = require('express').Router()
const c = require('../controllers/scheduleController')
const { protect, restrictTo } = require('../utils/auth')

const staff = restrictTo('bhw', 'nurse')

router.use(protect)
router.get('/', c.list)
router.get('/:id', c.get)
router.post('/', staff, c.create)
router.put('/:id', staff, c.update)

module.exports = router