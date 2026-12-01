// WBS 3.3.3 / 4.3.1 — Vaccination routes — Assigned: Azhlie D. Ramos, Julius P. Quijano
const router = require('express').Router()
const c = require('../controllers/vaccinationController')
const { protect, restrictTo } = require('../utils/auth')

router.use(protect)
router.get('/', c.list)
router.post('/', restrictTo('bhw', 'nurse'), c.mark)
router.delete('/:id', restrictTo('bhw', 'nurse'), c.undo)

module.exports = router