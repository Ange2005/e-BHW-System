const c = require('../../../controllers/scheduleController')
module.exports = (router, staff) => {
router.get('/:id', staff, c.get)
router.post('/', staff, c.create)
router.put('/:id', staff, c.update)
}
