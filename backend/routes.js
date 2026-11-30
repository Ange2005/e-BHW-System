const c = require('../../../controllers/scheduleController')
module.exports = (router, staff) => {
router.get('/', staff, c.list)
router.patch('/:id', staff, c.update)
}
